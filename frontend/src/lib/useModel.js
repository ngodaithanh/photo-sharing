import { useEffect, useState } from "react";
import fetchModel from "./fetchModelData";

export default function useModel(url, version = 0) {
  const [state, setState] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    fetchModel(url, { signal: controller.signal })
      .then((data) => setState({ url, version, data }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ url, version, error });
      });
    return () => controller.abort();
  }, [url, version]);
  return state?.url === url && state.version === version ? state : {};
}
