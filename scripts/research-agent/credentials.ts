import { password } from "@inquirer/prompts";
import { chmod, mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const getCredentialPath = () => {
  const configRoot = process.env.XDG_CONFIG_HOME ?? path.join(os.homedir(), ".config");

  return path.join(configRoot, "oadb", "openai-api-key");
};

export async function getOpenAIApiKey() {
  if (process.env.OPENAI_API_KEY?.trim()) {
    return process.env.OPENAI_API_KEY.trim();
  }

  const credentialPath = getCredentialPath();

  try {
    const savedKey = (await readFile(credentialPath, "utf8")).trim();

    if (savedKey) return savedKey;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  const apiKey = (
    await password({
      message: "OpenAI API key (stored in your user config directory):",
      mask: "*",
      validate: (value) => (value.trim() ? true : "An API key is required."),
    })
  ).trim();

  await mkdir(path.dirname(credentialPath), { recursive: true, mode: 0o700 });
  await writeFile(credentialPath, `${apiKey}\n`, { encoding: "utf8", mode: 0o600 });
  await chmod(credentialPath, 0o600);

  return apiKey;
}
