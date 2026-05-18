import { QuickReply } from '@/types';
import { generateId } from '@/utils';
import { dataStore } from './dataStore';

class QuickReplyService {
  getAllQuickReplies(): QuickReply[] {
    return dataStore.getQuickReplies();
  }

  getQuickRepliesByCategory(category: string): QuickReply[] {
    return dataStore.getQuickReplies().filter(qr => qr.category === category);
  }

  getCategories(): string[] {
    const quickReplies = dataStore.getQuickReplies();
    const categories = new Set<string>();
    
    quickReplies.forEach(qr => {
      if (qr.category) {
        categories.add(qr.category);
      }
    });

    return Array.from(categories);
  }

  async createQuickReply(
    title: string,
    content: string,
    category?: string
  ): Promise<QuickReply> {
    const quickReply: QuickReply = {
      id: generateId(),
      title,
      content,
      category,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    dataStore.addQuickReply(quickReply);
    return quickReply;
  }

  async updateQuickReply(
    id: string,
    updates: Partial<{ title: string; content: string; category: string }>
  ): Promise<void> {
    const quickReply = dataStore.getQuickReplies().find(qr => qr.id === id);
    if (!quickReply) {
      throw new Error('快捷回复不存在');
    }

    dataStore.updateQuickReply(id, updates);
  }

  async deleteQuickReply(id: string): Promise<void> {
    const quickReply = dataStore.getQuickReplies().find(qr => qr.id === id);
    if (!quickReply) {
      throw new Error('快捷回复不存在');
    }

    dataStore.deleteQuickReply(id);
  }

  searchQuickReplies(keyword: string): QuickReply[] {
    const lowerKeyword = keyword.toLowerCase();
    return dataStore.getQuickReplies().filter(qr => 
      qr.title.toLowerCase().includes(lowerKeyword) ||
      qr.content.toLowerCase().includes(lowerKeyword) ||
      (qr.category && qr.category.toLowerCase().includes(lowerKeyword))
    );
  }
}

export const quickReplyService = new QuickReplyService();
