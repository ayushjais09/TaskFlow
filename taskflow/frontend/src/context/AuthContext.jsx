import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import toast from "react-hot-toast";
import { loginApi, meApi, registerApi } from "../api/auth.api";

const AuthContext = createContext(null);

const initialState = {
  user: JSON.parse(localStorage.getItem("taskflow_user") || "null"),
  token: localStorage.getItem("taskflow_token"),
  loading: false
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "LOGIN":
      localStorage.setItem("taskflow_token", action.payload.token);
      localStorage.setItem("taskflow_user", JSON.stringify(action.payload.user));
      return { ...state, user: action.payload.user, token: action.payload.token, loading: false };
    case "LOGOUT":
      localStorage.removeItem("taskflow_token");
      localStorage.removeItem("taskflow_user");
      return { ...state, user: null, token: null, loading: false };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const login = async (payload) => {
    dispatch({ type: "SET_LOADING", payload: true });
    const { data } = await loginApi(payload);
    dispatch({ type: "LOGIN", payload: data.data });
    toast.success("Logged in");
  };

  const register = async (payload) => {
    dispatch({ type: "SET_LOADING", payload: true });
    const { data } = await registerApi(payload);
    dispatch({ type: "LOGIN", payload: data.data });
    toast.success("Account created");
  };

  const logout = () => dispatch({ type: "LOGOUT" });

  useEffect(() => {
    if (!state.token || state.user) return;
    meApi()
      .then(({ data }) => dispatch({ type: "LOGIN", payload: { token: state.token, user: data.data } }))
      .catch(() => dispatch({ type: "LOGOUT" }));
  }, [state.token, state.user]);

  const value = useMemo(() => ({ ...state, login, register, logout }), [state]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
