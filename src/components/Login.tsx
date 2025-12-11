import React, { useState } from "react";
import axios from "axios";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Snackbar from "@mui/material/Snackbar";
import CircularProgress from "@mui/material/CircularProgress";
import Carlist from "./Carlist";

type User = {
  username: string;
  password: string;
};

function Login() {
  const [user, setUser] = useState<User>({ username: "", password: "" });
  const [isAuthenticated, setAuth] = useState<boolean>(
    !!sessionStorage.getItem("jwt")
  );
  const [openErr, setOpenErr] = useState(false);
  const [loading, setLoading] = useState(false);

  const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8080").replace(
    /\/$/,
    ""
  );

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUser({ ...user, [event.target.name]: event.target.value });
  };

  const handleLogin = async () => {
    setLoading(true);
    setOpenErr(false);

    // Normalize endpoints we might need
    const tryUrls = [`${API_BASE}/auth/token`, `${API_BASE}/auth/token/`];

    // 1) Try OAuth2 password form (application/x-www-form-urlencoded) — typical FastAPI
    for (const url of tryUrls) {
      try {
        const params = new URLSearchParams();
        params.append("username", user.username);
        params.append("password", user.password);
        // some setups require grant_type=password:
        // params.append("grant_type", "password");

        const res = await axios.post(url, params.toString(), {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          // withCredentials: true, // enable if backend uses cookies
        });

        // FastAPI OAuth2 returns { access_token: "...", token_type: "bearer" }
        const token =
          res.data?.access_token ||
          res.data?.token ||
          res.headers?.authorization ||
          res.headers?.Authorization;

        if (token) {
          const final = typeof token === "string" && token.startsWith("Bearer ")
            ? token
            : `Bearer ${token}`;
          sessionStorage.setItem("jwt", final);
          setAuth(true);
          setLoading(false);
          return;
        }

        // If endpoint returned success but not token, continue to next attempt
      } catch (err: any) {
        // If 4xx/5xx, log details and try next fallback
        console.warn("Attempt to /auth/token failed:", err?.response?.status, err?.response?.data);
        // continue to next url in tryUrls
      }
    }

    // 2) As a fallback: maybe backend has custom /auth/login that accepts JSON — try it
    try {
      const res2 = await axios.post(`${API_BASE}/auth/login`, user, {
        headers: { "Content-Type": "application/json" },
      });

      const token2 =
        res2.data?.access_token ||
        res2.data?.token ||
        res2.headers?.authorization ||
        res2.headers?.Authorization;

      if (token2) {
        const final2 = typeof token2 === "string" && token2.startsWith("Bearer ")
          ? token2
          : `Bearer ${token2}`;
        sessionStorage.setItem("jwt", final2);
        setAuth(true);
        setLoading(false);
        return;
      }
    } catch (err: any) {
      console.warn("Fallback JSON login failed:", err?.response?.status, err?.response?.data);
    }

    // All attempts failed
    setOpenErr(true);
    setLoading(false);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("jwt");
    setAuth(false);
  };

  // logged in -> show Carlist (as before)
  if (isAuthenticated) {
    return <Carlist logOut={handleLogout} />;
  }

  return (
    <Stack spacing={2} alignItems="center" mt={4}>
      <TextField
        name="username"
        label="Username"
        onChange={handleChange}
        value={user.username}
      />
      <TextField
        name="password"
        type="password"
        label="Password"
        onChange={handleChange}
        value={user.password}
      />

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <Button
          variant="contained"
          onClick={handleLogin}
          disabled={loading || !user.username || !user.password}
        >
          Login
        </Button>
        {loading && <CircularProgress size={24} />}
      </div>

      <Snackbar
        open={openErr}
        autoHideDuration={4000}
        onClose={() => setOpenErr(false)}
        message="Login failed — check credentials & backend CORS"
      />
    </Stack>
  );
}

export default Login;
