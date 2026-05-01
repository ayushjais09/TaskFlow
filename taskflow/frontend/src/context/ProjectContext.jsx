import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { getProjectsApi } from "../api/project.api";
import { useAuth } from "./AuthContext";

const ProjectContext = createContext(null);

const initialState = { projects: [], loading: false };

function reducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_PROJECTS":
      return { ...state, projects: action.payload, loading: false };
    default:
      return state;
  }
}

export function ProjectProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { token } = useAuth();

  const refreshProjects = async () => {
    dispatch({ type: "SET_LOADING", payload: true });
    const { data } = await getProjectsApi();
    dispatch({ type: "SET_PROJECTS", payload: data.data });
  };

  useEffect(() => {
    if (!token) return;
    refreshProjects().catch(() => dispatch({ type: "SET_LOADING", payload: false }));
  }, [token]);

  const value = useMemo(() => ({ ...state, refreshProjects }), [state]);
  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export const useProjects = () => useContext(ProjectContext);
