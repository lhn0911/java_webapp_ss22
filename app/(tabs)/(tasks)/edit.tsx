import { yupResolver } from "@hookform/resolvers/yup";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { useForm } from "react-hook-form";
import { Text, View } from "react-native";
import * as yup from "yup";
import { updateTask } from "../../../apis/tasks";
import TaskForm from "../../../components/TaskForm";
import { TaskFormData, TaskPriority } from "../../../types";

// Schema tương tự Add, khớp TaskFormData
const schema: yup.ObjectSchema<TaskFormData> = yup
  .object({
    name: yup
      .string()
      .required("Tên công việc là bắt buộc")
      .min(3, "Tên phải có ít nhất 3 ký tự"),
    priority: yup
      .mixed<TaskPriority>()
      .oneOf(Object.values(TaskPriority) as TaskPriority[])
      .required(),
    description: yup.string().ensure(),
  })
  .required();

export default function EditTaskScreen() {
  const router = useRouter();
  // Lấy dữ liệu được truyền từ TaskListItem
  const params = useLocalSearchParams() as unknown as TaskFormData & {
    id: string;
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: params.name || "",
      priority: params.priority || TaskPriority.Medium,
      description: params.description || "",
    },
  });

  // Gọi API cập nhật
  const onSubmit = handleSubmit(async (data: TaskFormData) => {
    try {
      await updateTask(params.id, data);
      router.back();
    } catch (e) {
      console.warn("Cập nhật thất bại", e);
    }
  });

  if (!params.id) {
    return (
      <View>
        <Text>Không tìm thấy công việc.</Text>
      </View>
    );
  }

  return (
    <TaskForm control={control} errors={errors} onSubmit={onSubmit} isEdit />
  );
}
