import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { checkInstanceStatus, fetchData } from "../api/apiConfig";
import { AUTH_ENDPOINTS } from "../api/apiUrls";
import { InstanceStatus } from "../constants";

const useTokenVerification = () => {
  const [searchParams] = useSearchParams();
  const paramsToken = searchParams.get("token");
  const [apiError, setApiError] = useState<Error | null>(null);
  const [isVerified, setIsVerified] = useState<boolean>(true);

  useEffect(() => {
    const fetchTokenAndInstanceName = async () => {
      try {
        const instanceName = localStorage.getItem("instanceName");
        if (instanceName) {
          const data = await checkInstanceStatus(instanceName);

          if (
            data?.statusCode !== 200 &&
            data?.status !== InstanceStatus.ONLINE
          ) {
            localStorage.clear();
            throw new Error("Instance is expired");
          } else {
            setIsVerified(true);
          }
        } else if (paramsToken) {
          const response = await fetchData(AUTH_ENDPOINTS.VERIFY_TOKEN, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: paramsToken }),
          });

          if (response.success) {
            localStorage.setItem(
              "instanceName",
              response.responseObject.instance
            );
            setIsVerified(true);
          } else {
            setIsVerified(false);
            setApiError(new Error(response.message));
          }
        } else {
          setIsVerified(false);
        }
      } catch (error) {
        setApiError(error as Error);
        console.error("Error in token verification:", error);
        setIsVerified(false);
        localStorage.clear();
      }
    };

    fetchTokenAndInstanceName();
  }, []);

  if (apiError) {
    throw apiError; // This will trigger ErrorBoundary
  }

  return { isVerified };
};

export default useTokenVerification;
