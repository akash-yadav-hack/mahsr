import { APP_NAME } from "@mahsr/shared";

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: `${APP_NAME} API`,
    version: "1.0.0",
    description: "REST API for Mumbai–Ahmedabad High-Speed Rail Smart Passenger Platform",
  },
  servers: [
    {
      url: "/api/v1",
      description: "API v1",
    },
  ],
  paths: {
    "/health": {
      get: {
        summary: "Health check",
        tags: ["System"],
        responses: {
          "200": {
            description: "API is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "ok" },
                    service: { type: "string", example: "MAHSR Connect API" },
                    timestamp: { type: "string" },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};
