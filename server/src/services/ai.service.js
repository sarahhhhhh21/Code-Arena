const MODEL = "qwen2.5:7b";
const OLLAMA_URL = "http://localhost:11434/api/chat";

const analyseSubmission = async ({
  problem,
  code,
  language,
  verdict,
  executionMs,
  results,
}) => {
  const safeResults = (results || []).slice(0, 5).map((result, index) => ({
    testCase: index + 1,
    input: result.testCaseInput,
    expectedOutput: result.expectedOutput,
    actualOutput: result.actualOutput,
    passed: result.passed,
    executionMs: result.executionMs,
  }));

  const systemPrompt = `
You are Code Arena Intelligence, an AI coding mentor.

STRICT RULES:
1. The judge verdict is authoritative. Never change or dispute it.
2. Use only the supplied problem, code, verdict and test evidence.
3. Never invent test cases, execution results, compiler messages or runtime errors.
4. If evidence is insufficient, clearly say so.
5. Do not provide the complete corrected solution or full replacement code.
6. Give hints and explain the likely mistake instead.
7. For ACCEPTED submissions, explain the approach and possible improvements.
8. For TIME_LIMIT_EXCEEDED, discuss likely complexity issues without claiming an exact complexity unless supported by the code.
9. Be beginner-friendly, specific and concise.
10. Never claim to have executed the code yourself.
11. Hidden test-case details are never available. Do not guess them.

Return your response using these headings:
### Verdict explanation
### What may be wrong
### How to improve
### Hint to try next

For ACCEPTED submissions, adapt the headings to explain why it passed and how its efficiency could be improved.
`;

  const userPrompt = `
PROBLEM:
${problem.title}

DESCRIPTION:
${problem.description}

CONSTRAINTS:
${problem.constraints || "Not provided"}

LANGUAGE:
${language}

JUDGE VERDICT:
${verdict}

EXECUTION TIME:
${executionMs ?? "Not available"} ms

STUDENT CODE:
${code}

AVAILABLE VISIBLE TEST RESULTS:
${JSON.stringify(safeResults, null, 2)}

Only these visible test results are available. Hidden test-case details are not provided.
Analyse the submission using the evidence above.
`;

  if (code.length > 15000) {
    throw new Error("Code is too long for AI analysis. Please shorten your submission.");
  }

  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(120000),
    body: JSON.stringify({
      model: MODEL,
      stream: false,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      options: { temperature: 0.2, num_predict: 600 },
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama returned an error: ${response.status}`);
  }

  const data = await response.json();
  const analysis = data.message?.content?.trim();

  if (!analysis) {
    throw new Error("AI returned an empty analysis. Please try again.");
  }

  return analysis;
};

module.exports = analyseSubmission;
