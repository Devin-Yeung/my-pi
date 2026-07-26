# Refresh Subscription Detail on session start and turn end

We refresh ZenMux Subscription Detail on `session_start` and every `turn_end`, not on a timer and not only on demand. Usage mainly moves during turns, so event-driven refresh stays current without blind polling against the management API rate limit.
