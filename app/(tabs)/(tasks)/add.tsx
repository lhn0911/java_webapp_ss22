// app/(tabs)/(tasks)/add.tsx
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "expo-router";
import React from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { createTask } from "../../../apis/tasks";
import TaskForm from "../../../components/TaskForm";
import { TaskFormData, TaskPriority } from "../../../types";

// Định nghĩa schema validation phù hợp với TaskFormData
const schema: yup.ObjectSchema<TaskFormData> = yup
  .object({
    name: yup
      .string()
      .required("Tên công việc là bắt buộc")
      .min(3, "Tên phải có ít nhất 3 ký tự"),
    priority: yup
      .mixed<TaskPriority>()
      .oneOf(Object.values(TaskPriority) as TaskPriority[])
      .required("Vui lòng chọn độ ưu tiên"),
    description: yup.string().ensure(), // chuyển undefined thành ""
  })
  .required();

export default function AddTaskScreen() {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      priority: TaskPriority.Medium,
      description: "",
    },
  });

  // Gọi API tạo mới
  const onSubmit = async (data: TaskFormData) => {
    try {
      await createTask(data);
      router.back();
    } catch (e) {
      console.warn("Thêm mới thất bại", e);
    }
  };

  return (
    <TaskForm
      control={control}
      errors={errors}
      onSubmit={handleSubmit(onSubmit)}
    />
  );
}
