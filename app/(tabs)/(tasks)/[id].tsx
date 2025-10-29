// app/(tabs)/(tasks)/[id].tsx
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getTaskDetail } from "../../../apis/tasks";
import { Task } from "../../../types";

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [task, setTask] = React.useState<Task | null>(null);
  const [notFound, setNotFound] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getTaskDetail(id);
        if (mounted) setTask(data || null);
        if (mounted && !data) setNotFound(true);
      } catch (e) {
        if (mounted) setNotFound(true);
      }
    };
    if (id) load();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (notFound) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Không tìm thấy công việc.</Text>
      </SafeAreaView>
    );
  }

  if (!task) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.label}>Đang tải...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{task.name}</Text>

        <View style={styles.detailItem}>
          <Text style={styles.label}>Trạng thái:</Text>
          <Text
            style={[
              styles.value,
              { color: task.status === "Hoàn thành" ? "green" : "orange" },
            ]}
          >
            {task.status}
          </Text>
        </View>

        <View style={styles.detailItem}>
          <Text style={styles.label}>Độ ưu tiên:</Text>
          <Text style={styles.value}>{task.priority}</Text>
        </View>

        <View style={styles.descriptionContainer}>
          <Text style={styles.label}>Mô tả:</Text>
          <Text style={styles.descriptionText}>{task.description}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
// ... (Styles cho màn Chi tiết)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#111",
  },
  detailItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  label: {
    fontSize: 16,
    color: "#555",
    fontWeight: "500",
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
  },
  descriptionContainer: {
    marginTop: 20,
  },
  descriptionText: {
    fontSize: 15,
    color: "#333",
    lineHeight: 22,
    marginTop: 8,
  },
  errorText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 18,
    color: "red",
  },
});
