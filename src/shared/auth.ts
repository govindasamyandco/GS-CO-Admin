import { jwtDecode } from "jwt-decode";

export function isAdminAuthenticated() {
  const token = localStorage.getItem("adminToken");

  if (!token) return false;

  try {
    const decoded = jwtDecode<{ exp?: number }>(token);

    if (!decoded.exp) {
      console.warn("JWT missing expiration.");
      localStorage.removeItem("adminToken");

      return false;
    }
    if (decoded.exp * 1000 < Date.now()) {
      console.warn("JWT has expired.");
      localStorage.removeItem("adminToken");

      return false;
    }
    return true;
  } catch (error) {
    console.error("Error validating JWT.", error);
    localStorage.removeItem("adminToken");

    return false;
  }
}
