import { disconnectSeedClient, seedTasks } from "./seed.mjs";

const baseUrl = process.env.SMOKE_BASE_URL || "http://localhost:5173";

const log = (message) => console.log(`[smoke] ${message}`);

const assertOk = async (response, step) => {
  if (response.ok) return;
  const text = await response.text();
  throw new Error(`${step} failed: ${response.status} ${response.statusText} - ${text}`);
};

async function run() {
  log(`Using base URL: ${baseUrl}`);

  let getResponse = await fetch(`${baseUrl}/api/tasks`);
  await assertOk(getResponse, "GET /api/tasks");
  let payload = await getResponse.json();
  let tasks = Array.isArray(payload.tasks) ? payload.tasks : [];
  log(`GET /api/tasks => ${tasks.length} tasks`);

  if (tasks.length === 0) {
    log("No tasks found. Running seed...");
    await seedTasks();
    getResponse = await fetch(`${baseUrl}/api/tasks`);
    await assertOk(getResponse, "GET /api/tasks (after seed)");
    payload = await getResponse.json();
    tasks = Array.isArray(payload.tasks) ? payload.tasks : [];
    if (tasks.length === 0) {
      throw new Error("Seed executed but there are still no tasks to test PUT.");
    }
  }

  const targetTask = tasks[0];
  const updatePayload = {
    id: targetTask.id,
    notas: `[smoke ${new Date().toISOString()}] update test`,
  };

  const putResponse = await fetch(`${baseUrl}/api/tasks`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatePayload),
  });
  await assertOk(putResponse, "PUT /api/tasks");
  log(`PUT /api/tasks => updated task ${targetTask.id}`);

  if (process.env.GEMINI_API_KEY) {
    const insightsResponse = await fetch(`${baseUrl}/api/insights`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tasks: [targetTask] }),
    });
    await assertOk(insightsResponse, "POST /api/insights");
    log("POST /api/insights => OK");
  } else {
    log("Skipping POST /api/insights because GEMINI_API_KEY is not set.");
  }

  log("Smoke test completed successfully.");
}

run()
  .catch((error) => {
    console.error("[smoke] Error:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectSeedClient();
  });
