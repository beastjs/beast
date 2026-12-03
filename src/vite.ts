import { dirname, relative, resolve } from "node:path";
import { createOctaneCompiler } from "octane/compiler/bundler";
import {
  octane as octaneVite,
  type OctaneVitePluginOptions,
} from "octane/compiler/vite";
import type { Plugin, PluginOption, ResolvedConfig } from "vite";
import { compileBeastResult, componentNameFromPath } from "./compiler.js";
import { mapGeneratedError } from "./diagnostics.js";
import type { ProjectComponentOptions } from "./project.js";
import { composeSourceMaps } from "./source-map.js";

export interface BeastViteOptions {
  components?: Readonly<Record<string, ProjectComponentOptions>>;
  /**
   * The complete adapter forwards these options to Octane's native-source
   * plugin. Beast-generated TSRX consumes its direct compiler subset.
   */
  octane?: OctaneVitePluginOptions;
}

/** Compile `.btsx` modules through Beast and then Octane in one Vite transform. */
export function beast(options: BeastViteOptions = {}): Plugin {
  let config: ResolvedConfig | undefined;
  let octaneCompiler: ReturnType<typeof createOctaneCompiler> | undefined;
  let hmrEnabled = false;
  let profileEnabled = false;

  return {
    name: "beast:tsrx",
    enforce: "pre",
    configResolved(resolved) {
      config = resolved;
      if (options.octane?.output === "ts" && resolved.oxc === false) {
        throw new Error("Beast octane output: 'ts' requires Vite's OXC transform to be enabled.");
      }
      hmrEnabled = resolved.command === "serve" && options.octane?.hmr !== false;
      profileEnabled = options.octane?.ssr !== true &&
        (options.octane?.profile === true ||
          (options.octane?.profile === "auto" && resolved.command === "serve"));
      octaneCompiler = createOctaneCompiler({
        root: resolved.root,
        environment: "client",
        hmr: hmrEnabled ? "vite" : false,
        dev: resolved.command === "serve",
        profile: profileEnabled,
        strong: options.octane?.strong === true,
        ...(options.octane?.output === undefined ? {} : { output: options.octane.output }),
        ...(options.octane?.knownAttributeSpreads === undefined
          ? {}
          : { knownAttributeSpreads: options.octane.knownAttributeSpreads }),
        ...(options.octane?.domBindingFixedProps === undefined
          ? {}
          : { domBindingFixedProps: options.octane.domBindingFixedProps }),
        ...(options.octane?.opaqueSignalHandles === undefined
          ? {}
          : { opaqueSignalHandles: options.octane.opaqueSignalHandles }),
        ...(options.octane?.exclude === undefined ? {} : { exclude: options.octane.exclude }),
        ...(options.octane?.renderers === undefined
          ? {}
          : { renderers: options.octane.renderers }),
        ...(options.octane?.requireDirective === undefined
          ? {}
          : { requireDirective: options.octane.requireDirective }),
        warn: (message) => resolved.logger.warn(message),
      });
    },
    resolveId(source, importer) {
      if (importer === undefined || !hasHydrateQuery(source)) return null;

      const importerFile = cleanId(importer);
      const requestedFile = cleanId(source);
      if (!importerFile.endsWith(".btsx") || !requestedFile.endsWith(".tsrx")) return null;

      const generatedTsrxFile = importerFile.replace(/\.btsx$/u, ".tsrx");
      if (resolve(dirname(importerFile), requestedFile) !== generatedTsrxFile) return null;

      return `${importerFile}${source.slice(requestedFile.length)}`;
    },
    transform(source, id, transformOptions) {
      const filename = cleanId(id);
      if (!filename.endsWith(".btsx")) return null;
      if (config === undefined || octaneCompiler === undefined) {
        throw new Error("The Beast Vite plugin was used before Vite configuration completed.");
      }

      const projectName = toPosix(relative(config.root, filename));
      const configured = options.components?.[projectName];
      const tsrx = compileBeastResult(source, {
        filename,
        componentName: configured?.componentName ?? componentNameFromPath(filename),
        ...(configured?.propsParam === undefined ? {} : { propsParam: configured.propsParam }),
      });
      const tsrxId = `${filename.replace(/\.btsx$/u, ".tsrx")}${id.slice(filename.length)}`;
      const server = options.octane?.ssr ??
        (transformOptions?.ssr === true || this.environment?.config.consumer === "server");
      const environment = server ? "server" : "client";
      let result: ReturnType<typeof octaneCompiler.transform>;
      try {
        result = octaneCompiler.transform(tsrx.code, tsrxId, {
          environment,
          hmr: environment === "client" && hmrEnabled ? "vite" : false,
          dev: config.command === "serve",
          profile: environment === "client" && profileEnabled,
          strong: options.octane?.strong === true,
        });
      } catch (error) {
        throw mapGeneratedError(error, tsrx.map, source, filename, tsrx.code);
      }
      if (result === null) {
        throw new Error(`Octane declined to compile generated TSRX for ${projectName}.`);
      }
      const meta = Array.isArray(result.independentWidgets) && result.independentWidgets.length > 0
        ? { "octane:independent-widgets": result.independentWidgets }
        : null;
      if (result.lang === "ts") {
        const oxc = this.environment?.config.oxc ?? config.oxc ?? {};
        if (oxc === false) {
          throw new Error("Beast octane output: 'ts' requires Vite's OXC transform to be enabled.");
        }
        const { include, exclude, jsxInject, jsxRefreshInclude, jsxRefreshExclude, ...transformOptions } = oxc;
        const typed = result;
        return import("vite").then(async ({ transformWithOxc }) => {
          const emitted = await transformWithOxc(
            typed.code,
            filename,
            { ...transformOptions, lang: "ts", sourcemap: true },
            typed.map as Parameters<typeof transformWithOxc>[3],
            config,
          );
          return { code: emitted.code, map: composeSourceMaps(emitted.map, tsrx.map) as never, meta };
        });
      }
      return { code: result.code, map: composeSourceMaps(result.map, tsrx.map) as never, meta };
    },
    handleHotUpdate(context) {
      if (context.file.endsWith(".btsx")) octaneCompiler?.invalidate(context.file);
    },
  };
}

/**
 * Complete Octane compiler integration for mixed `.btsx` and native `.tsrx`
 * projects. Use this once in `vite.config.ts`.
 */
export function beastOctane(options: BeastViteOptions = {}): PluginOption {
  return [beast(options), octaneVite(options.octane)];
}

function cleanId(id: string): string {
  return id.split(/[?#]/u, 1)[0] ?? id;
}

function hasHydrateQuery(id: string): boolean {
  return /(?:\?|&)octane-hydrate=/u.test(id.slice(cleanId(id).length));
}

function toPosix(path: string): string {
  return path.split(/[/\\]/u).join("/");
}
