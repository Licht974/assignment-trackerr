import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  Platform,
} from 'react-native';
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../constants/firebase';
import { useAuth } from '../../context/AuthContext';
import { router } from 'expo-router';
import { Assignment } from '../../types';

export default function AssignmentsScreen() {
  const [newTitle, setNewTitle] = useState('');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!user) {
      router.replace('/login');
      return;
    }

    const q = query(
      collection(db, 'assignments'),
      where('owner', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Assignment));
      setAssignments(data);
    }, (error) => {
      console.error('Firestore error:', error);
    });

    return unsubscribe;
  }, [user]);

  const addAssignment = async () => {
    const title = newTitle.trim();
    if (!title || !user) return;

    try {
      await addDoc(collection(db, 'assignments'), {
        title,
        status: 'pending',
        owner: user.uid,
        createdAt: serverTimestamp(),
      });
      setNewTitle('');
    } catch (error) {
      Alert.alert('Error', 'Failed to add assignment: ' + (error as Error).message);
    }
  };

  const deleteAssignment = async (id: string) => {
    Alert.alert('Delete', 'Delete this assignment?', [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await deleteDoc(doc(db, 'assignments', id));
        } catch (error) {
          Alert.alert('Error', 'Failed to delete assignment');
        }
      } },
    ]);
  };

  if (!user) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📚 My Assignments ({assignments.length})</Text>
        <Text style={styles.subtitle}>{user.email}</Text>
      </View>
      <View style={styles.addContainer}>
        <TextInput
          style={styles.input}
          placeholder="Add new assignment title..."
          value={newTitle}
          onChangeText={setNewTitle}
          onSubmitEditing={addAssignment}
          blurOnSubmit={false}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addAssignment}>
          <Text style={styles.addBtnText}>➕</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={assignments}
        renderItem={({ item }) => (
          <View style={styles.assignmentCard}>
            <View style={styles.assignmentInfo}>
              <Text style={styles.assignmentTitle}>{item.title}</Text>
              <Text style={styles.assignmentStatus}>{item.status?.toUpperCase()}</Text>
            </View>
            <TouchableOpacity onPress={() => deleteAssignment(item.id)} style={styles.deleteBtn}>
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyText}>No assignments yet</Text>
            <Text style={styles.emptySubtext}>Add your first assignment to get started tracking!</Text>
          </View>
        }
      />
      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingTop: Platform.OS === 'android' ? 10 : 0,
  },
  header: {
    backgroundColor: '#4f46e5',
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
  },
  addContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  addBtn: {
    backgroundColor: '#10b981',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  addBtnText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  assignmentCard: {
    backgroundColor: 'white',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  assignmentInfo: {
    flex: 1,
  },
  assignmentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  assignmentStatus: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  deleteBtn: {
    backgroundColor: '#f87171',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  deleteText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#64748b',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
  },
  logoutBtn: {
    backgroundColor: '#ef4444',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

