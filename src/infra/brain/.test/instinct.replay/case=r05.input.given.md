I retried the skeptic integration suites just now and they failed the same way, so stone `5.1.execution.from_vision` is still blocked.

**The red cell (todo 15):** none of the skeptic integration suites has ever run, and none of their snapshots is written. The run stops at setup: `jest.integration.env.ts:113` loads the test keys in strict mode, and all five are missing (`OPENROUTER_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `TAVILY_API_KEY`, `XAI_API_KEY`). These skills don't call any model or remote service, but the shared setup still requires the keys. I won't try any other way around them, since you denied the keyless run.

**PR:** none yet. It opens, closing #818 and #834, once the route reaches that point.

**To unblock, either one works:**
1. Set the test keys, then run the suites and write their snapshots:
   ```sh
   rhx keyrack set --owner ehmpath --key <KEY> --env test --vault <vault>
   rhx git.repo.test --what integration --scope path://domain.roles --mode apply --resnap
   ```
2. Or allow the keyless run, which covers these suites only:
   ```sh
   npx jest -c ./.temp/jest.keyless.config.ts --forceExit --updateSnapshot src/domain.roles/skeptic src/domain.roles/roleBootClamps.integration.test.ts
   ```

Once a run goes through, I'll show each regression test fails without its fix and passes with it. I'll also check whether the role's 9,000 boot budget holds when measured in a real session; that number is still unmeasured. Then I'll resubmit the stone for review round i003.
