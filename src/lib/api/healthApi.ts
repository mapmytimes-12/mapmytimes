import axios from "axios";

const GATEWAY_URL = process.env.NEXT_PUBLIC_API_URL;

export async function checkGatewayHealth() {
  try {
    const res = await axios.get(`${GATEWAY_URL}/actuator/health`, { timeout: 5000 });
    return res.data.status === "UP";
  } catch {
    return false;
  }
}
