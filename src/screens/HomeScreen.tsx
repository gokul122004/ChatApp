import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Chat, User } from '../types';

export default function HomeScreen({ navigation }: any) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchChats();
  }, [user]);

  const fetchChats = async () => {
  if (!user) return;

  setLoading(true);
  try {
    const { data: participantData, error: participantError } = await supabase
      .from('chat_participants')
      .select('chat_id')
      .eq('user_id', user.id);

    if (participantError) throw participantError;

    const chatIds = participantData?.map(p => p.chat_id) || [];

    if (chatIds.length === 0) {
      setChats([]);
      return;
    }

    const { data: chatsData, error: chatsError } = await supabase
      .from('chats')
      .select('*')
      .in('id', chatIds)
      .order('last_message_at', { ascending: false });

    if (chatsError) throw chatsError;

    // Remove duplicates by id
    const uniqueChats = chatsData?.filter((chat, index, self) => 
      index === self.findIndex(c => c.id === chat.id)
    ) || [];

    setChats(uniqueChats);
  } catch (error) {
    console.error('Error fetching chats:', error);
    Alert.alert('Error', 'Failed to load chats');
  } finally {
    setLoading(false);
  }
};

  const searchUsers = async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .ilike('username', `%${query}%`)
        .neq('id', user?.id)
        .limit(10);

      if (error) throw error;
      setSearchResults(data || []);
    } catch (error) {
      console.error('Error searching users:', error);
    }
  };

  const createOrGetChat = async (otherUser: User) => {
  if (!user) return;

  try {
    // First, check if a direct chat already exists between these two users
    const { data: existingChats, error: existingError } = await supabase
      .from('chat_participants')
      .select(`
        chat_id,
        chats!inner(is_group)
      `)
      .eq('user_id', user.id);

    if (existingError) throw existingError;

    const userChatIds = existingChats?.map(ec => ec.chat_id) || [];

    if (userChatIds.length > 0) {
      // Check if there's already a chat with the other user
      const { data: existingChat, error: chatError } = await supabase
        .from('chat_participants')
        .select('chat_id')
        .in('chat_id', userChatIds)
        .eq('user_id', otherUser.id)
        .single();

      if (chatError && chatError.code !== 'PGRST116') throw chatError;

      if (existingChat) {
        // Chat already exists, navigate to it
        navigation.navigate('Chat', { chatId: existingChat.chat_id });
        setSearchQuery('');
        setSearchResults([]);
        return;
      }
    }

    // Create new chat only if no existing chat found
    const { data: newChat, error: chatError } = await supabase
      .from('chats')
      .insert([{ is_group: false }])
      .select()
      .single();

    if (chatError) throw chatError;

    // Add both users to chat
    const { error: participantError } = await supabase
      .from('chat_participants')
      .insert([
        { chat_id: newChat.id, user_id: user.id },
        { chat_id: newChat.id, user_id: otherUser.id },
      ]);

    if (participantError) throw participantError;

    // Navigate to the new chat
    navigation.navigate('Chat', { chatId: newChat.id });
    setSearchQuery('');
    setSearchResults([]);
    fetchChats(); // Refresh the chat list
  } catch (error: any) {
    console.error('Error creating chat:', error);
    Alert.alert('Error', 'Failed to create chat');
  }
};

  const renderChatItem = ({ item }: { item: Chat }) => (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() => navigation.navigate('Chat', { chatId: item.id })}
    >
      <View style={styles.chatAvatar}>
        <Text style={styles.chatAvatarText}>
          {item.is_group ? 'G' : 'U'}
        </Text>
      </View>
      <View style={styles.chatInfo}>
        <Text style={styles.chatName}>
          {item.is_group ? item.name : 'Direct Message'}
        </Text>
        <Text style={styles.lastMessage} numberOfLines={1}>
          {item.last_message || 'No messages yet'}
        </Text>
      </View>
      {item.last_message_at && (
        <Text style={styles.time}>
          {new Date(item.last_message_at).toLocaleDateString()}
        </Text>
      )}
    </TouchableOpacity>
  );

  if (loading && chats.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search users by username..."
        value={searchQuery}
        onChangeText={(text) => {
          setSearchQuery(text);
          searchUsers(text);
        }}
        placeholderTextColor="#999"
      />

      {searchResults.length > 0 && (
        <View style={styles.searchResults}>
          {searchResults.map((result) => (
            <TouchableOpacity
              key={result.id}
              style={styles.searchResultItem}
              onPress={() => createOrGetChat(result)}
            >
              <Text style={styles.searchResultText}>{result.username}</Text>
              <Text style={styles.searchResultSubtext}>{result.display_name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Text style={styles.sectionTitle}>Your Chats</Text>
      <FlatList
        data={chats}
        renderItem={renderChatItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No chats yet. Search for users to start chatting!</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  searchResults: {
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    marginBottom: 15,
    maxHeight: 200,
  },
  searchResultItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchResultText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  searchResultSubtext: {
    fontSize: 14,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  chatAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  chatAvatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  chatInfo: {
    flex: 1,
  },
  chatName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#333',
  },
  lastMessage: {
    fontSize: 14,
    color: '#666',
  },
  time: {
    fontSize: 12,
    color: '#999',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 20,
    fontSize: 16,
  },
});