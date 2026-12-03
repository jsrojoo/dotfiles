import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const atlasSource = await readFile(new URL("../agent/extensions/atlas.ts", import.meta.url), "utf8");
const settings = JSON.parse(await readFile(new URL("../settings.json", import.meta.url), "utf8"));
const userSettings = JSON.parse(await readFile(new URL("../agent/settings.json", import.meta.url), "utf8"));
const azureModels = JSON.parse(await readFile(new URL("../agent/models.json", import.meta.url), "utf8"));

test("loads the Atlas provider extension from user settings", () => {
	assert.ok(userSettings.extensions.includes("~/dotfiles/.pi/agent/extensions/atlas.ts"));
	assert.ok(userSettings.enabledModels.includes("atlas/gpt-6-luna:medium"));
	assert.match(atlasSource, /pi\.registerProvider\("atlas"/);
});

test("uses only supported GPT-6 models", () => {
	assert.doesNotMatch(atlasSource, /"gpt-6-sol"/);
	assert.match(atlasSource, /"gpt-6-luna"/);
	assert.equal(settings.defaultProvider, "azure");
	assert.equal(settings.defaultModel, "gpt-6-luna");
	assert.equal(azureModels.providers.azure.models.find((model: { id: string }) => model.id === "gpt-6-luna").samplingParams.service_tier, "fast");
});

test("disables GPT-6.1-Sol for Azure but keeps Atlas enabled", () => {
	assert.ok(!userSettings.enabledModels.includes("azure/gpt-6.1-sol:medium"));
	assert.ok(userSettings.enabledModels.includes("atlas/gpt-6.1-sol:medium"));
	assert.match(atlasSource, /"gpt-6\.1-sol"/);
	assert.equal(azureModels.providers.azure.models.some((model: { id: string }) => model.id === "gpt-6.1-sol"), false);
});
