// ==========================================================
// EGL307 BACKEND INTEGRATION TEST
// ==========================================================
//
// This test checks the existing backend and Redis containers.
//
// It does not modify the existing backend code.
//
// Test flow:
//
// 1. Connect to the backend container.
// 2. Request /api/visits.
// 3. Confirm that the server returns a visit number.
// 4. Request /api/visits again.
// 5. Confirm that the visit count increases by one.
// ==========================================================

const http = require("http");

// Docker Compose service name and backend port
const BACKEND_HOST = "backend";
const BACKEND_PORT = 5000;

// Maximum number of attempts while waiting for the backend
const MAX_RETRIES = 20;

// Wait 2 seconds between attempts
const RETRY_DELAY = 2000;


// ==========================================================
// Send an HTTP request to the existing backend
// ==========================================================

function requestVisits() {
  return new Promise((resolve, reject) => {
    const request = http.get(
      {
        hostname: BACKEND_HOST,
        port: BACKEND_PORT,
        path: "/api/visits",
        timeout: 5000,
      },
      (response) => {
        let data = "";

        response.on("data", (chunk) => {
          data += chunk;
        });

        response.on("end", () => {
          try {
            const body = JSON.parse(data);

            resolve({
              statusCode: response.statusCode,
              body,
            });
          } catch (error) {
            reject(
              new Error(`Backend returned invalid JSON: ${data}`)
            );
          }
        });
      }
    );

    request.on("timeout", () => {
      request.destroy();
      reject(new Error("Backend request timed out"));
    });

    request.on("error", (error) => {
      reject(error);
    });
  });
}


// ==========================================================
// Wait until the backend container is ready
// ==========================================================

async function waitForBackend() {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(
        `Waiting for backend... attempt ${attempt}/${MAX_RETRIES}`
      );

      const response = await requestVisits();

      if (response.statusCode === 200) {
        console.log("Backend is ready.");
        return;
      }
    } catch (error) {
      console.log(`Backend not ready: ${error.message}`);
    }

    await new Promise((resolve) =>
      setTimeout(resolve, RETRY_DELAY)
    );
  }

  throw new Error(
    "Backend did not become ready within the allowed time."
  );
}


// ==========================================================
// Run the automated tests
// ==========================================================

async function runTests() {
  try {
    console.log("");
    console.log("==========================================");
    console.log("Starting EGL307 automated tests");
    console.log("==========================================");

    // Wait for Express and Redis to start
    await waitForBackend();

    // ------------------------------------------------------
    // Test 1: Backend returns HTTP status code 200
    // ------------------------------------------------------

    const firstResponse = await requestVisits();

    if (firstResponse.statusCode !== 200) {
      throw new Error(
        `Test 1 failed: Expected HTTP 200 but received ${firstResponse.statusCode}`
      );
    }

    console.log(
      "PASS: Backend /api/visits returned HTTP status 200."
    );


    // ------------------------------------------------------
    // Test 2: Response contains a numeric visit count
    // ------------------------------------------------------

    const firstCount = firstResponse.body.number;

    if (typeof firstCount !== "number") {
      throw new Error(
        "Test 2 failed: Response did not contain a numeric visit count."
      );
    }

    console.log(
      `PASS: Backend returned a numeric visit count: ${firstCount}.`
    );


    // ------------------------------------------------------
    // Test 3: Redis visit counter increases
    // ------------------------------------------------------

    const secondResponse = await requestVisits();
    const secondCount = secondResponse.body.number;

    if (secondCount !== firstCount + 1) {
      throw new Error(
        `Test 3 failed: Expected ${firstCount + 1}, but received ${secondCount}.`
      );
    }

    console.log(
      `PASS: Redis visit count increased from ${firstCount} to ${secondCount}.`
    );


    // ------------------------------------------------------
    // All tests passed
    // ------------------------------------------------------

    console.log("");
    console.log("==========================================");
    console.log("All tests passed successfully.");
    console.log("==========================================");

    process.exit(0);
  } catch (error) {
    console.error("");
    console.error("==========================================");
    console.error("TEST FAILED");
    console.error(error.message);
    console.error("==========================================");

    process.exit(1);
  }
}

runTests();