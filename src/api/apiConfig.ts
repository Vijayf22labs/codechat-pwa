import { AUTH_ENDPOINTS, MESSAGE_ENDPOINTS } from "../api/apiUrls";
import { InstanceStatus } from "../constants";
import { getMobileOS } from "../utils/formUtils";

export async function fetchData(
  url: string,
  customOptions: any = {},
  timeout: number = 20000
) {
  const instanceName = localStorage.getItem("instanceName");
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  const commonHeaders = {
    id: instanceName,
    "X-AUTHORIZATION-INSTANCE": instanceName,
    "X-SOURCE": "pwa",
    "X-MOBILE-OS": getMobileOS(), // Add OS header
  };
  // Merge custom headers with common headers
  const headers = {
    ...commonHeaders,
    ...customOptions.headers,
  };
  const options = {
    ...customOptions,
    headers,
    signal: controller.signal,
  };

  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || "API request failed");
    }
    return data;
  } catch (error: unknown) {
    if ((error as { name: string }).name === "AbortError") {
      throw new Error("Request timed out");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const getAllPendingMessagesByReciever = async (
  apiUrl: string,
  instanceName: string,
  reciever: string
) => {
  try {
    // const instanceName = await getExtensionStorage("instanceName");
    const apiResponse = await fetchData(
      `${apiUrl}/whatsapp/schedules?status=pending&receiver=${reciever}`,
      {
        headers: { id: `${instanceName}` },
        "Content-Type": "application/json",
      }
    );

    if (apiResponse?.responseObject?.messages) {
      return apiResponse?.responseObject?.messages;
    }
  } catch (err) {
    console.error("Error fetching API response:", err);
    return [];
  }
};

export const deleteMsg = async (id: string): Promise<{ success: boolean }> => {
  return fetchData(MESSAGE_ENDPOINTS.DELETE_MESSAGE(id), {
    method: "DELETE",
  })
    .then(() => ({ success: true }))
    .catch(() => ({ success: false }));
};

export const fetchMessagesByStatus = async (
  status: string,
  currentPage: number,
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>,
  setTotalPages: React.Dispatch<React.SetStateAction<number>>,
  pageSize: number,
  setMessages: React.Dispatch<React.SetStateAction<any[]>>,
  setMessageCount?: React.Dispatch<React.SetStateAction<number>>
) => {
  const response = await fetchData(
    `${MESSAGE_ENDPOINTS.GET_MESSAGES(
      status
    )}&page=${currentPage}&pageSize=${pageSize}`
  );

  if (!response?.success) throw new Error(`API Error: ${response.status}`);

  const newMessages = response?.responseObject?.messages || [];
  const totalRecords = response?.responseObject?.meta?.totalRecords || 0;
  setTotalPages(totalRecords === 0 ? 0 : Math.ceil(totalRecords / pageSize));
  setCurrentPage((prev) => prev + 1);

  if (setMessageCount) setMessageCount(totalRecords);

  setMessages((prev) => [...prev, ...newMessages]);
};

export const deliverMessageNow = async (
  messageid: string
): Promise<boolean> => {
  try {
    const fetchDataOptions = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message_id: messageid }),
    };

    const apiResponse = await fetchData(
      MESSAGE_ENDPOINTS.DELIVER_MESSAGE,
      fetchDataOptions
    );

    return apiResponse?.success || false;
  } catch (error) {
    console.error("Error delivering message:", error);
    return false;
  }
};

export const getTag = async () => {
  const instanceName = localStorage.getItem("instanceName");
  try {
    const fetchDataOptions = {
      method: "GET",
      headers: { "Content-Type": "application/json", id: `${instanceName}` },
    };

    const apiResponse = await fetchData(
      MESSAGE_ENDPOINTS.ADD_USER_TO_LABEL,
      fetchDataOptions
    );

    return apiResponse.responseObject;
  } catch (err) {
    console.error("Error fetching tags:", err);
    return { tags: [] };
  }
};

export const checkInstanceStatus = async (
  instanceName: string
): Promise<{ statusCode: number; status: string }> => {
  const url = `${AUTH_ENDPOINTS.INTANCE_STATUS}/${instanceName}`;

  const customOptions = {
    headers: { "Content-Type": "application/json" },
  };

  try {
    const data = await fetchData(url, customOptions);
    const {
      statusCode,
      responseObject: { status: status },
    } = data;
    return { statusCode, status };
  } catch (err) {
    console.error("Error fetching instance status:", err);
    return { statusCode: 500, status: InstanceStatus.OFFLINE };
  }
};
