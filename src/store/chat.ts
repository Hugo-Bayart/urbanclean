import { create } from 'zustand';
import type { Message } from '@/types';

/**
 * Génère un ID simple pour les messages
 */
function generateMessageId() {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

interface ChatState {
  messages: Message[];
  addMessage: (input: {
    conversationId: string;
    senderRole: 'client' | 'provider' | 'system';
    text: string;
  }) => void;
  getMessages: (conversationId: string) => Message[];
}

// Messages de test pour les commandes mockées
const mockMessages: Message[] = [
  // Conversation commande 1 (Marie - vomi véhicule)
  {
    id: 'msg_test_1',
    conversationId: 'conv_order_test_1',
    senderRole: 'system',
    text: 'Nouvelle demande de nettoyage :\n📋 Véhicule Peugeot 208\n🧹 Très sale\n💬 Vomi sur les sièges arrière, besoin d\'un nettoyage en profondeur. Merci de prévoir des produits adaptés.',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_2',
    conversationId: 'conv_order_test_1',
    senderRole: 'client',
    text: 'Bonjour, je suis désolée pour l\'état du véhicule. Mon enfant a été malade pendant le trajet. Est-ce possible de faire ce nettoyage aujourd\'hui ?',
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
  // Conversation commande 2 (Pierre - appartement)
  {
    id: 'msg_test_3',
    conversationId: 'conv_order_test_2',
    senderRole: 'system',
    text: 'Nouvelle demande de nettoyage :\n📋 Appartement (65m²)\n🧹 Salissure normale\n💬 Appartement 2 pièces, nettoyage après déménagement.',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_4',
    conversationId: 'conv_order_test_2',
    senderRole: 'client',
    text: 'Bonjour, l\'appartement est vide, j\'ai les clés. À quelle heure pouvez-vous passer demain ?',
    createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_5',
    conversationId: 'conv_order_test_2',
    senderRole: 'system',
    text: '✅ Le prestataire a confirmé la commande.\nTotal : 120.00€',
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_6',
    conversationId: 'conv_order_test_2',
    senderRole: 'provider',
    text: 'Bonjour ! Je confirme le rendez-vous pour demain. Je peux passer vers 14h si cela vous convient ?',
    createdAt: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_7',
    conversationId: 'conv_order_test_2',
    senderRole: 'client',
    text: 'Parfait, 14h me convient très bien. Je vous enverrai l\'adresse exacte par SMS. Merci !',
    createdAt: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
  },
  // Conversation commande 3 (Sophie - Clio)
  {
    id: 'msg_test_8',
    conversationId: 'conv_order_test_3',
    senderRole: 'system',
    text: 'Nouvelle demande de nettoyage :\n📋 Véhicule Renault Clio\n🧹 Légèrement sale\n💬 Simple lavage intérieur, véhicule récent et bien entretenu.',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_9',
    conversationId: 'conv_order_test_3',
    senderRole: 'system',
    text: '✅ Le prestataire a confirmé la commande.\nTotal : 45.00€',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_9b',
    conversationId: 'conv_order_test_3',
    senderRole: 'provider',
    text: 'Bonjour Sophie, je confirme le rendez-vous. À dans 4 heures !',
    createdAt: new Date(Date.now() - 100 * 60 * 1000).toISOString(),
  },
  // Conversation commande 4 (Alex - BMW en attente)
  {
    id: 'msg_test_10',
    conversationId: 'conv_order_test_4',
    senderRole: 'system',
    text: 'Nouvelle demande de nettoyage :\n📋 Véhicule BMW Serie 3\n🧹 Salissure normale\n💬 Véhicule de fonction, nettoyage mensuel habituel.',
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_10b',
    conversationId: 'conv_order_test_4',
    senderRole: 'client',
    text: 'Bonjour, c\'est pour mon véhicule de fonction. Le nettoyage habituel suffit. Merci de confirmer !',
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  // Conversation commande 5 (Alex - maison confirmée)
  {
    id: 'msg_test_11',
    conversationId: 'conv_order_test_5',
    senderRole: 'system',
    text: 'Nouvelle demande de nettoyage :\n📋 Maison (120m²)\n🧹 Salissure normale\n💬 Maison avec grandes baies vitrées, prévoir échelle.',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_12',
    conversationId: 'conv_order_test_5',
    senderRole: 'provider',
    text: 'Bonjour Alex, j\'ai bien noté pour l\'échelle. Combien de fenêtres avez-vous à l\'étage ?',
    createdAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_13',
    conversationId: 'conv_order_test_5',
    senderRole: 'client',
    text: '5 fenêtres à l\'étage, dont 2 grandes baies vitrées au salon qui font 3m de haut.',
    createdAt: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_14',
    conversationId: 'conv_order_test_5',
    senderRole: 'system',
    text: 'Le prestataire a ajouté un supplément de 20€.\nNouveau total : 170€',
    createdAt: new Date(Date.now() - 21 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_15',
    conversationId: 'conv_order_test_5',
    senderRole: 'provider',
    text: 'Pour les grandes baies vitrées, j\'ai ajouté un supplément de 20€ pour le matériel spécialisé. J\'espère que ça vous convient !',
    createdAt: new Date(Date.now() - 21 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_16',
    conversationId: 'conv_order_test_5',
    senderRole: 'system',
    text: '✅ Le prestataire a confirmé la commande.\nTotal : 170.00€',
    createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'msg_test_17',
    conversationId: 'conv_order_test_5',
    senderRole: 'client',
    text: 'Pas de souci, c\'est tout à fait normal. À après-demain alors !',
    createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
  },
];

export const useChat = create<ChatState>((set, get) => ({
  messages: [...mockMessages],
  
  addMessage: ({ conversationId, senderRole, text }) => {
    const msg: Message = {
      id: generateMessageId(),
      conversationId,
      senderRole,
      text,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ messages: [...s.messages, msg] }));
  },
  
  getMessages: (conversationId) =>
    get().messages.filter((m) => m.conversationId === conversationId),
}));
