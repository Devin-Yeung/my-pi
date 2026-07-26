import { Data, Effect, Option, Schema } from "effect";
import type { FetchResult } from "./types";
import { SubscriptionDetailOkResponse } from "./types";

const ENDPOINT = "https://zenmux.ai/api/v1/management/subscription/detail";

class ZenMuxError extends Data.TaggedError("ZenMuxError")<{
  readonly message: string;
}> {}

const ErrorBody = Schema.Union(
  Schema.Struct({ message: Schema.String }),
  Schema.Struct({ error: Schema.String }),
);

function httpErrorDetail(body: unknown): string {
  return Option.match(Schema.decodeUnknownOption(ErrorBody)(body), {
    onNone: () => JSON.stringify(body),
    onSome: (value) => ("message" in value ? value.message : value.error),
  });
}

const fetchSubscriptionDetailEffect = (apiKey: string) =>
  Effect.gen(function* () {
    const response = yield* Effect.tryPromise({
      try: () =>
        fetch(ENDPOINT, {
          headers: {
            Authorization: `Bearer ${apiKey}`,
          },
        }),
      catch: (error) => {
        const message = error instanceof Error ? error.message : String(error);
        return new ZenMuxError({ message: `ZenMux request failed: ${message}` });
      },
    });

    const body = yield* Effect.tryPromise({
      try: () => response.json() as Promise<unknown>,
      catch: () =>
        new ZenMuxError({
          message: `ZenMux returned non-JSON (HTTP ${response.status})`,
        }),
    });

    if (!response.ok) {
      return yield* new ZenMuxError({
        message: `ZenMux HTTP ${response.status}: ${httpErrorDetail(body)}`,
      });
    }

    const { data } = yield* Schema.decodeUnknown(SubscriptionDetailOkResponse)(body).pipe(
      Effect.mapError(() => new ZenMuxError({ message: "ZenMux response data failed validation" })),
    );

    return data;
  });

export function fetchSubscriptionDetail(apiKey: string): Promise<FetchResult> {
  return Effect.runPromise(
    fetchSubscriptionDetailEffect(apiKey).pipe(
      Effect.match({
        onFailure: (error) => ({ kind: "error" as const, message: error.message }),
        onSuccess: (detail) => ({ kind: "ok" as const, detail }),
      }),
    ),
  );
}
