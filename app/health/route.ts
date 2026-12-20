// Liveness probe for Cloud Run and the load balancer.
export function GET() {
  return Response.json({ status: "ok", service: "wiab-frontend" });
}
