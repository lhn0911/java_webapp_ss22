import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useNavigation, useRouter } from "expo-router";
import React, { useLayoutEffect, useState } from "react";
import {
  Button,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { deleteTask, getAllTasks, toggleTaskStatus } from "../../../apis/tasks";
import TaskListItem from "../../../components/TaskListItem";
import { Task, TaskStatus } from "../../../types";

export default function TaskListScreen() {
  const navigation = useNavigation();
  const router = useRouter();

  // State dữ liệu từ API và modal
  const [tasks, setTasks] = useState<Task[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Thêm nút "Thêm mới" (+) vào header
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={() => router.push("/(tabs)/(tasks)/add")}>
          <Ionicons
            name="add-circle"
            size={30}
            color="#007AFF"
            style={{ marginRight: 15 }}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, router]);

  // Tải danh sách từ API
  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllTasks();
      setTasks(data || []);
    } catch (e) {
      console.warn("Không thể tải danh sách công việc", e);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Tự động refetch khi quay lại màn hình list sau khi thêm/sửa
  useFocusEffect(
    React.useCallback(() => {
      fetchData();
      return undefined;
    }, [fetchData])
  );

  const handleToggleStatus = async (id: string) => {
    const current = tasks.find((t) => t.id === id);
    if (!current) return;
    const nextStatus =
      current.status === TaskStatus.Completed
        ? TaskStatus.Pending
        : TaskStatus.Completed;
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
    );
    try {
      await toggleTaskStatus(id, nextStatus);
    } catch (e) {
      // revert if failed
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: current.status } : t))
      );
      console.warn("Cập nhật trạng thái thất bại", e);
    }
  };

  const openDeleteModal = (id: string) => {
    setSelectedTaskId(id);
    setModalVisible(true);
  };

  const handleDeleteTask = async () => {
    if (!selectedTaskId) return;
    const id = selectedTaskId;
    // Optimistic remove
    const prev = tasks;
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
    setModalVisible(false);
    setSelectedTaskId(null);
    try {
      await deleteTask(id);
    } catch (e) {
      // revert if failed
      setTasks(prev);
      console.warn("Xóa công việc thất bại", e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={tasks}
        renderItem={({ item }) => (
          <TaskListItem
            task={item}
            onToggleStatus={handleToggleStatus}
            onDelete={openDeleteModal}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshing={loading}
        onRefresh={fetchData}
      />

      {/* Modal xác nhận xóa */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalView}>
            <Text style={styles.modalText}>
              Bạn có chắc chắn muốn xóa công việc này?
            </Text>
            <View style={styles.modalButtons}>
              <Button title="Hủy" onPress={() => setModalVisible(false)} />
              <Pressable style={styles.deleteButton} onPress={handleDeleteTask}>
                <Text style={styles.deleteButtonText}>Xóa</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ... (Styles cho màn hình List và Modal)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f4f8",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalText: {
    marginBottom: 20,
    textAlign: "center",
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
  },
  deleteButton: {
    backgroundColor: "red",
    borderRadius: 5,
    paddingVertical: 10,
    paddingHorizontal: 20,
    elevation: 2,
    marginLeft: 15,
  },
  deleteButtonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
});
