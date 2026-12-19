import { afterEach, describe, expect, test } from "bun:test";
import { mkdtemp, readFile, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { compile } from "octane/compiler";
import { compileBeast } from "../../../src/index.js";
import { createProject } from "../src/index.js";

const temporaryDirectories: string[] = [];
const SOURCE_ALIAS = '"@": fileURLToPath(new URL("./src", import.meta.url))';
const TYPESCRIPT_CHECK = "node -e require('./node_modules/typescript')";

async function readTsconfig(directory: string): Promise<{
  types?: string[];
  paths?: Record<string, string[]>;
  compiler?: string;
}> {
  const { compilerOptions, tsrx } = JSON.parse(
    await readFile(resolve(directory, "tsconfig.json"), "utf8"),
  ) as {
    compilerOptions: { types?: string[]; paths?: Record<string, string[]> };
    tsrx?: { compiler?: string };
  };
  return {
    types: compilerOptions.types,
    paths: compilerOptions.paths,
    compiler: tsrx?.compiler,
  };
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ),
  );
});

async function temporaryDirectory(): Promise<string> {
  const directory = await mkdtemp(resolve(tmpdir(), "create-beast-test-"));
  temporaryDirectories.push(directory);
  return directory;
}

describe("create-beast", () => {
  test("creates a complete project without installing or initializing Git", async () => {
    const cwd = await temporaryDirectory();
    const result = await createProject({
      cwd,
      directory: "My Beast App",
      install: false,
      git: false,
      compilerSpec: "file:/local/beast-tsrx.tgz",
    });

    expect(result.packageName).toBe("my-beast-app");
    expect(result.installed).toBe(false);
    expect(result.gitInitialized).toBe(false);
    expect(result.bundler).toBe("vite");
    expect(result.ui).toBe("base-ui");
    expect(await readFile(resolve(result.directory, ".gitignore"), "utf8")).toContain(
      "node_modules/",
    );

    const packageJson = JSON.parse(
      await readFile(resolve(result.directory, "package.json"), "utf8"),
    ) as { name: string; dependencies: Record<string, string>; devDependencies: Record<string, string> };
    expect(packageJson.name).toBe("my-beast-app");
    expect(packageJson.dependencies["beast-tsrx"]).toBe("file:/local/beast-tsrx.tgz");
    expect(packageJson.dependencies.octane).toBe("0.33.0");
    expect(packageJson.devDependencies["@tsrx/oxc"]).toBe("0.24.0");
    expect(packageJson.devDependencies["@tsrx/typescript-plugin"]).toBe("0.7.28");
    expect(packageJson.dependencies["@octanejs/base-ui"]).toBe("0.2.3");
    const app = await readFile(resolve(result.directory, "src", "App.btsx"), "utf8");
    expect(app).toContain("props { docsUrl }: Props");
    expect(app).toContain("interface Props");
    expect(app).toContain("useState(0)");
    expect(app).toContain("{ label: 'Documentation', href: docsUrl }");
    expect(app).toContain("each link in links key link.label");
    expect(app).toContain('output(aria-live="polite") #{count}');
    expect(app.split("\n").length).toBeLessThan(45);
    const tsrx = compileBeast(app, { filename: "src/App.btsx" });
    for (const mode of ["client", "server"] as const) {
      expect(compile(tsrx, "src/App.tsrx", { mode, hmr: false }).diagnostics).toEqual([]);
    }
    const viteConfig = await readFile(resolve(result.directory, "vite.config.ts"), "utf8");
    expect(viteConfig).toContain("plugins: [beastOctane()]");
    expect(viteConfig).toContain(SOURCE_ALIAS);
    expect(viteConfig).toBe(
      await readFile(resolve(import.meta.dir, "../src/template/vite.config.ts"), "utf8"),
    );
    expect(await readTsconfig(result.directory)).toEqual({
      types: ["vite/client", "node"],
      paths: { "@/*": ["./src/*"] },
      compiler: "octane/compiler/volar",
    });
    expect(await readFile(resolve(result.directory, "src/style.css"), "utf8")).not.toContain(
      "@import \"tailwindcss\"",
    );
    expect(await readFile(resolve(result.directory, "src/style.css"), "utf8")).not.toContain(
      "@import 'tailwindcss'",
    );
    expect(await readFile(resolve(result.directory, "src/style.css"), "utf8")).toContain(
      "prefers-reduced-motion",
    );
    expect(await readFile(resolve(result.directory, "public/beast.svg"), "utf8")).toContain(
      '<svg xmlns="http://www.w3.org/2000/svg"',
    );
    expect(await readFile(resolve(result.directory, "index.html"), "utf8")).toContain(
      "<title>Beast</title>",
    );
    expect(await readFile(resolve(result.directory, "src/style.css"), "utf8")).toContain(
      "light-dark(",
    );
    expect(await readFile(resolve(result.directory, "CHANGELOG.md"), "utf8")).toContain(
      "## [Unreleased]",
    );
    const main = await readFile(resolve(result.directory, "src", "main.ts"), "utf8");
    expect(main).toContain("docsUrl");
    expect(main).toContain("https://beast-docs.vercel.app");
  });

  test("creates a Tailwind project with dedicated template", async () => {
    const cwd = await temporaryDirectory();
    const result = await createProject({
      cwd,
      directory: "my-tailwind-app",
      install: false,
      git: false,
      tailwind: true,
      compilerSpec: "file:/local/beast-tsrx.tgz",
    });

    expect(result.packageName).toBe("my-tailwind-app");
    const packageJson = JSON.parse(
      await readFile(resolve(result.directory, "package.json"), "utf8"),
    ) as {
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    expect(packageJson.dependencies.octane).toBe("0.33.0");
    expect(packageJson.devDependencies["@tsrx/oxc"]).toBe("0.24.0");
    expect(packageJson.devDependencies["@tsrx/typescript-plugin"]).toBe("0.7.28");
    expect(packageJson.devDependencies["tailwindcss"]).toBe("^4.3.3");
    expect(packageJson.devDependencies["@tailwindcss/vite"]).toBe("^4.3.3");
    const viteConfig = await readFile(resolve(result.directory, "vite.config.ts"), "utf8");
    expect(viteConfig).toContain('import tailwindcss from "@tailwindcss/vite"');
    expect(viteConfig).toContain("plugins: [tailwindcss(), beastOctane()]");
    expect(viteConfig).toBe(
      await readFile(resolve(import.meta.dir, "../template-tailwind/vite.config.ts"), "utf8"),
    );
    const style = await readFile(resolve(result.directory, "src/style.css"), "utf8");
    expect(style).toContain('@import "tailwindcss"');
    const app = await readFile(resolve(result.directory, "src", "App.btsx"), "utf8");
    expect(app).toContain("props { docsUrl }: Props");
    expect(app).toContain("each link in links key link.label");
    expect(await readFile(resolve(result.directory, "public/beast.svg"), "utf8")).toContain(
      '<svg xmlns="http://www.w3.org/2000/svg"',
    );
  });

  test("keeps CSS and Tailwind feature markup in parity", async () => {
    const cwd = await temporaryDirectory();
    const css = await createProject({
      cwd,
      directory: "css-app",
      install: false,
      git: false,
      compilerSpec: "file:/local/beast-tsrx.tgz",
    });
    const tailwind = await createProject({
      cwd,
      directory: "tailwind-app",
      install: false,
      git: false,
      tailwind: true,
      compilerSpec: "file:/local/beast-tsrx.tgz",
    });

    for (const path of ["src/App.btsx", "src/main.ts", "index.html", "public/beast.svg"]) {
      expect(await readFile(resolve(css.directory, path), "utf8")).toBe(
        await readFile(resolve(tailwind.directory, path), "utf8"),
      );
    }
  });

  test("creates a Rspack project with the Octane Radix binding", async () => {
    const cwd = await temporaryDirectory();
    const result = await createProject({
      cwd,
      directory: "rspack-radix",
      install: false,
      git: false,
      bundler: "rspack",
      ui: "radix",
    });
    const packageJson = JSON.parse(
      await readFile(resolve(result.directory, "package.json"), "utf8"),
    ) as {
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };

    expect(packageJson.dependencies["beast-tsrx"]).toBe("0.33.0");
    expect(packageJson.dependencies.octane).toBe("0.33.0");
    expect(result.bundler).toBe("rspack");
    expect(result.ui).toBe("radix");
    expect(packageJson.dependencies["@octanejs/radix"]).toBe("0.1.87");
    expect(packageJson.devDependencies["@octanejs/rspack-plugin"]).toBe("0.5.0");
    expect(packageJson.devDependencies["@tsrx/oxc"]).toBe("0.24.0");
    expect(packageJson.devDependencies.vite).toBeUndefined();
    expect(packageJson.scripts.build).toBe("rspack build --mode production");
    const config = await readFile(resolve(result.directory, "rspack.config.ts"), "utf8");
    expect(config).toContain('from "beast-tsrx/rspack"');
    expect(config).toContain("new HtmlRspackPlugin");
    expect(config).toContain('import { fileURLToPath } from "node:url";');
    expect(config).toContain(SOURCE_ALIAS);
    expect(await readTsconfig(result.directory)).toEqual({
      types: ["node"],
      paths: { "@/*": ["./src/*"] },
      compiler: "octane/compiler/volar",
    });
    expect(await readFile(resolve(result.directory, "index.html"), "utf8"))
      .not.toContain('/src/main.ts');
  });

  test("creates an Rsbuild shadcn project with Tailwind enabled", async () => {
    const cwd = await temporaryDirectory();
    const result = await createProject({
      cwd,
      directory: "rsbuild-shadcn",
      install: false,
      git: false,
      bundler: "rsbuild",
      ui: "shadcn",
    });
    const packageJson = JSON.parse(
      await readFile(resolve(result.directory, "package.json"), "utf8"),
    ) as {
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };

    expect(packageJson.dependencies["@octanejs/shadcn"]).toBe("0.0.77");
    expect(packageJson.devDependencies["@octanejs/rsbuild-plugin"]).toBe("0.3.1");
    expect(packageJson.devDependencies["@tsrx/oxc"]).toBe("0.24.0");
    expect(packageJson.devDependencies["@rsbuild/plugin-tailwindcss"]).toBe("^2.0.3");
    const config = await readFile(resolve(result.directory, "rsbuild.config.ts"), "utf8");
    expect(config).toContain('from "beast-tsrx/rsbuild"');
    expect(config).toContain("pluginTailwindcss()");
    expect(config).toContain('import { fileURLToPath } from "node:url";');
    expect(config).toContain(SOURCE_ALIAS);
    expect(await readTsconfig(result.directory)).toEqual({
      types: ["node"],
      paths: { "@/*": ["./src/*"] },
      compiler: "octane/compiler/volar",
    });
    expect(await readFile(resolve(result.directory, "src/style.css"), "utf8"))
      .toContain('@source "../node_modules/@octanejs/shadcn"');
  });

  test("refuses a non-empty directory unless force is explicit", async () => {
    const cwd = await temporaryDirectory();
    const target = resolve(cwd, "existing");
    await Bun.write(resolve(target, "mine.txt"), "keep me");

    await expect(
      createProject({ cwd, directory: "existing", install: false, git: false }),
    ).rejects.toThrow("Target directory is not empty");

    await createProject({
      cwd,
      directory: "existing",
      install: false,
      git: false,
      force: true,
    });
    expect(await readFile(resolve(target, "mine.txt"), "utf8")).toBe("keep me");
  });

  for (const bundler of ["vite", "rspack", "rsbuild"] as const) {
    test(`wires development tools for ${bundler} and defers initializers without installation`, async () => {
      const cwd = await temporaryDirectory();
      const result = await createProject({
        cwd, directory: bundler, bundler, install: false, git: false,
        devtools: true, pageBuilder: true, beastUi: true, icons: true,
      }, { runCommand: async () => { throw new Error("Must not run commands without installation"); } });
      const manifest = await Bun.file(resolve(result.directory, "package.json")).json();
      expect(manifest.devDependencies["@beastjs/devtools"]).toBe("latest");
      expect(manifest.devDependencies["@beastjs/page-builder"]).toBe("latest");
      expect(manifest.devDependencies["@beastjs/cli"]).toBe("latest");
      expect(manifest.dependencies["@beastjs/cli"]).toBeUndefined();
      expect(manifest.devDependencies.tailwindcss).toBe("^4.3.3");
      const config = await readFile(resolve(result.directory, `${bundler}.config.ts`), "utf8");
      expect(config).toContain(`from "@beastjs/devtools/${bundler}"`);
      expect(config).toContain(`from "@beastjs/page-builder/${bundler}"`);
      expect(config).toContain("beastDevtools(), beastPageBuilder()");
      expect(config).toContain(bundler === "vite" ? 'profile: "auto"' : 'profile: process.env.NODE_ENV !== "production"');
      expect(config).toContain(bundler === "rsbuild" ? "...beastOctane(" : "beastOctane(");
      expect(result.pendingCommands).toEqual([
        "bun run beast-ui init --package-manager bun",
        "bun run beast-ui icons init --framework beast",
      ]);
      expect(await readFile(resolve(result.directory, "src/style.css"), "utf8")).toContain('@import "tailwindcss"');
      const readme = await readFile(resolve(result.directory, "README.md"), "utf8");
      expect(readme).toContain("TanStack router");
      expect(readme).toContain("bun run beast-ui icons init");
    });
  }

  test("initializes UI and icons only after a successful dependency install in the target", async () => {
    const cwd = await temporaryDirectory();
    const commands: string[] = [];
    const target = resolve(cwd, "initialized");
    const result = await createProject({ cwd, directory: "initialized", git: false, beastUi: true, icons: true }, {
      quiet: true,
      runCommand: async (command, args, directory, stdio) => {
        expect(directory).toBe(target);
        expect(stdio).toBe("pipe");
        commands.push([command, ...args].join(" "));
        return { code: 0, output: "" };
      },
    });
    expect(commands).toEqual([
      "bun install", TYPESCRIPT_CHECK, "bun run beast-ui init --package-manager bun",
      "bun run beast-ui icons init --framework beast", TYPESCRIPT_CHECK,
    ]);
    expect(result.installed).toBe(true);
    expect(result.pendingCommands).toEqual([]);
  });

  test("icons can initialize independently of Beast UI and Tailwind", async () => {
    const cwd = await temporaryDirectory();
    const commands: string[] = [];
    const result = await createProject({ cwd, directory: "icons-only", git: false, icons: true }, {
      runCommand: async (command, args) => {
        commands.push([command, ...args].join(" "));
        return { code: 0, output: "" };
      },
    });
    expect(commands).toEqual([
      "bun install", TYPESCRIPT_CHECK, "bun run beast-ui icons init --framework beast", TYPESCRIPT_CHECK,
    ]);
    expect(await readFile(resolve(result.directory, "src/style.css"), "utf8")).not.toContain('@import "tailwindcss"');
    expect(result.addons).toEqual(["icons"]);
  });

  test("failed installation preserves scaffold files and gives all remaining commands", async () => {
    const cwd = await temporaryDirectory();
    const commands: string[] = [];
    let error: unknown;
    try {
      await createProject({ cwd, directory: "install-failure", git: false, beastUi: true, icons: true }, {
        runCommand: async (command, args) => {
          commands.push([command, ...args].join(" "));
          return { code: 1, output: "registry unavailable" };
        },
      });
    } catch (cause) { error = cause; }
    expect(commands).toEqual(["bun install"]);
    expect(String(error)).toContain("registry unavailable");
    expect(String(error)).toContain("bun run beast-ui init --package-manager bun");
    expect(String(error)).toContain("bun run beast-ui icons init --framework beast");
    expect(await Bun.file(resolve(cwd, "install-failure/package.json")).exists()).toBe(true);
  });

  test("repairs a truncated TypeScript file even when Bun installation reports success", async () => {
    const cwd = await temporaryDirectory();
    const commands: string[] = [];
    let cacheDirectory: string | undefined;
    const result = await createProject({ cwd, directory: "repaired", git: false, icons: true }, {
      quiet: true,
      runCommand: async (command, args, directory, _stdio, env) => {
        commands.push([command, ...args].join(" "));
        const typescript = resolve(directory, "node_modules/typescript");
        if (command === "node") {
          const checked = Bun.spawnSync(["node", ...args], { cwd: directory, stderr: "pipe", stdout: "pipe" });
          return { code: checked.exitCode, output: checked.stderr.toString() };
        }
        if (args[0] === "install") {
          await Bun.write(resolve(typescript, "package.json"), '{"main":"lib/typescript.js"}');
          if (args.includes("--force")) {
            cacheDirectory = args[args.indexOf("--cache-dir") + 1]!;
            expect(await readdir(cacheDirectory)).toEqual([]);
            expect(env?.BUN_INSTALL_CACHE_DIR).toBe(cacheDirectory);
            expect(args).toContain("--frozen-lockfile");
            await Bun.write(resolve(typescript, "lib/typescript.js"), "module.exports = {};");
          } else {
            await Bun.write(resolve(typescript, "lib/typescript.js"), ") {");
          }
        }
        return { code: 0, output: "" };
      },
    });
    expect(result.installed).toBe(true);
    expect(cacheDirectory).toBeDefined();
    expect(commands).toEqual([
      "bun install", TYPESCRIPT_CHECK,
      `bun install --force --frozen-lockfile --backend=copyfile --cache-dir ${cacheDirectory}`,
      TYPESCRIPT_CHECK, "bun run beast-ui icons init --framework beast", TYPESCRIPT_CHECK,
    ]);
    await expect(stat(cacheDirectory!)).rejects.toMatchObject({ code: "ENOENT" });
  });

  test("stops before add-on initialization if TypeScript still fails after repair", async () => {
    const cwd = await temporaryDirectory();
    const commands: string[] = [];
    await expect(createProject({ cwd, directory: "broken", git: false, icons: true }, {
      runCommand: async (command, args) => {
        commands.push([command, ...args].join(" "));
        return command === "node" ? { code: 1, output: "SyntaxError: Unexpected token ')'" } : { code: 0, output: "" };
      },
    })).rejects.toThrow("SyntaxError: Unexpected token ')'");
    expect(commands.filter((command) => command.startsWith("bun install"))).toHaveLength(2);
    expect(commands.filter((command) => command === TYPESCRIPT_CHECK)).toHaveLength(2);
    expect(commands.some((command) => command.includes("icons init"))).toBe(false);
  });

  test("failed icon initialization only suggests the unfinished command", async () => {
    const cwd = await temporaryDirectory();
    await expect(createProject({ cwd, directory: "icon-failure", git: false, beastUi: true, icons: true }, {
      runCommand: async (_command, args) => ({
        code: args.includes("icons") ? 2 : 0,
        output: args.includes("icons") ? "SVG conflict" : "",
      }),
    })).rejects.toThrow("Continue with:\n  cd " + resolve(cwd, "icon-failure") + "\n  bun run beast-ui icons init --framework beast");
  });
});
