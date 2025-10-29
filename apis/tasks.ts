import { Task, TaskFormData, TaskPriority, TaskStatus } from "../types";
import axiosInstance from "../utils/axiosInstance";

// Kiểu phản hồi chung từ API
interface ApiResponse<T> {
  data: T;
  message?: string;
}

function unwrapResponse<T>(res: any): T {
  if (res?.data?.data !== undefined) return res.data.data as T;
  if (res?.data?.result !== undefined) return res.data.result as T;
  if (res?.data !== undefined) return res.data as T;
  return res as T;
}

// --- Mapping giữa enum hiển thị (TV) và code DB ---
function priorityCodeToLabel(code: string): TaskPriority {
  switch (String(code).toUpperCase()) {
    case "HIGH":
      return TaskPriority.High;
    case "MEDIUM":
      return TaskPriority.Medium;
    case "LOW":
    default:
      return TaskPriority.Low;
  }
}

function priorityLabelToCode(label: TaskPriority): "HIGH" | "MEDIUM" | "LOW" {
  switch (label) {
    case TaskPriority.High:
      return "HIGH";
    case TaskPriority.Medium:
      return "MEDIUM";
    case TaskPriority.Low:
    default:
      return "LOW";
  }
}

function statusCodeToLabel(code: string): TaskStatus {
  switch (String(code).toUpperCase()) {
    case "COMPLETED":
      return TaskStatus.Completed;
    case "PENDING":
    default:
      return TaskStatus.Pending;
  }
}

function statusLabelToCode(label: TaskStatus): "PENDING" | "COMPLETED" {
  switch (label) {
    case TaskStatus.Completed:
      return "COMPLETED";
    case TaskStatus.Pending:
    default:
      return "PENDING";
  }
}

// Chuẩn hóa task từ API về đúng kiểu Task (TV label)
function normalizeApiTask(apiTask: any): Task {
  return {
    id: String(apiTask.id ?? apiTask.taskId ?? apiTask._id ?? ""),
    name: apiTask.name ?? apiTask.title ?? "",
    description: apiTask.description ?? apiTask.desc ?? "",
    priority: priorityCodeToLabel(
      apiTask.priority ?? apiTask.priorityCode ?? "LOW"
    ),
    status: statusCodeToLabel(
      apiTask.status ?? apiTask.statusCode ?? "PENDING"
    ),
  };
}

// Lấy danh sách tất cả công việc
export async function getAllTasks() {
  try {
    const response = await axiosInstance.get<ApiResponse<Task[]>>("tasks/all");
    const raw = unwrapResponse<any>(response);
    const list = Array.isArray(raw) ? raw : raw?.items || [];
    return (list as any[]).map(normalizeApiTask);
  } catch (e) {
    const alt = await axiosInstance.get<ApiResponse<Task[]>>("tasks");
    const raw = unwrapResponse<any>(alt);
    const list = Array.isArray(raw) ? raw : raw?.items || [];
    return (list as any[]).map(normalizeApiTask);
  }
}

// Lấy chi tiết công việc theo id
export async function getTaskDetail(id: string) {
  try {
    const response = await axiosInstance.get<ApiResponse<Task>>(`tasks/${id}`);
    const raw = unwrapResponse<any>(response);
    return normalizeApiTask(raw);
  } catch (e) {
    // fallback đường dẫn khác nếu backend hỗ trợ
    const alt = await axiosInstance.get<ApiResponse<Task>>(
      `tasks/detail/${id}`
    );
    const raw = unwrapResponse<any>(alt);
    return normalizeApiTask(raw);
  }
}

// Tạo công việc mới
export async function createTask(payload: TaskFormData) {
  const body = {
    name: payload.name,
    description: payload.description ?? "",
    priority: priorityLabelToCode(payload.priority),
    status: "PENDING", // mặc định
  };
  const response = await axiosInstance.post<ApiResponse<Task>>("tasks", body);
  const raw = unwrapResponse<any>(response);
  return normalizeApiTask(raw);
}

// Cập nhật công việc
export async function updateTask(id: string, payload: TaskFormData) {
  const body = {
    name: payload.name,
    description: payload.description ?? "",
    priority: priorityLabelToCode(payload.priority),
  };
  const response = await axiosInstance.put<ApiResponse<Task>>(
    `tasks/${id}`,
    body
  );
  const raw = unwrapResponse<any>(response);
  return normalizeApiTask(raw);
}

// Xóa công việc
export async function deleteTask(id: string) {
  const response = await axiosInstance.delete<ApiResponse<{ id: string }>>(
    `tasks/${id}`
  );
  return unwrapResponse<{ id: string }>(response);
}

// Đổi trạng thái hoàn thành/đang chờ
export async function toggleTaskStatus(id: string, nextStatus: TaskStatus) {
  try {
    const response = await axiosInstance.patch<ApiResponse<Task>>(
      `tasks/${id}/status`,
      { status: statusLabelToCode(nextStatus) }
    );
    const raw = unwrapResponse<any>(response);
    return normalizeApiTask(raw);
  } catch (e) {
    // Thử PUT /tasks/:id/status
    try {
      const viaPutStatus = await axiosInstance.put<ApiResponse<Task>>(
        `tasks/${id}/status`,
        { status: statusLabelToCode(nextStatus) }
      );
      const raw = unwrapResponse<any>(viaPutStatus);
      return normalizeApiTask(raw);
    } catch {}

    // Thử POST /tasks/:id/status
    try {
      const viaPostStatus = await axiosInstance.post<ApiResponse<Task>>(
        `tasks/${id}/status`,
        { status: statusLabelToCode(nextStatus) }
      );
      const raw = unwrapResponse<any>(viaPostStatus);
      return normalizeApiTask(raw);
    } catch {}

    // Thử PATCH/PUT toàn bộ task tại /tasks/:id
    try {
      const viaPatch = await axiosInstance.patch<ApiResponse<Task>>(
        `tasks/${id}`,
        { status: statusLabelToCode(nextStatus) }
      );
      const raw = unwrapResponse<any>(viaPatch);
      return normalizeApiTask(raw);
    } catch {}

    const viaPut = await axiosInstance.put<ApiResponse<Task>>(`tasks/${id}`, {
      status: statusLabelToCode(nextStatus),
    });
    const raw = unwrapResponse<any>(viaPut);
    return normalizeApiTask(raw);
  }
}
