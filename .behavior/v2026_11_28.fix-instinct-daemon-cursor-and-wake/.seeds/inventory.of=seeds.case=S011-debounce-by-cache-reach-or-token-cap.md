# S011 · debounce-by-cache-reach-or-token-cap

## .said
> and we probably want to debounce every 3min (or just under the cache-read ratio, to keep the cache hot) OR every N turns (to keep th total tokens per run under 30k). should be easy to do since output tokens are _way_ less than input tokens in volume right?

## .settled
the daemon batches the unjudged text of a session and asks when the batch's oldest entry nears the cache reach (about 3 min) or when the batch nears 30k tokens, whichever comes first.

## .landed
- 1.vision.yield.md
