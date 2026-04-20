import {
  FieldPath,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'

import { db } from './dbConfig.js'

const decisionsCol = collection(db, 'decisions')

export async function createDecision(userId, decisionData) {
  try {
    if (!userId) throw new Error('createDecision: userId is required')
    if (!decisionData || typeof decisionData !== 'object') {
      throw new Error('createDecision: decisionData must be an object')
    }

    const payload = {
      user_id: userId,
      ...decisionData,
      created_at: new Date().toISOString(),
    }

    const ref = await addDoc(decisionsCol, payload)
    return { id: ref.id, ...payload }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    throw new Error(`createDecision failed: ${message}`)
  }
}

export async function fetchUserDecisions(userId) {
  try {
    if (!userId) throw new Error('fetchUserDecisions: userId is required')

    const q = query(
      decisionsCol,
      where('user_id', '==', userId),
      orderBy('created_at', 'desc')
    )

    const snap = await getDocs(q)
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    throw new Error(`fetchUserDecisions failed: ${message}`)
  }
}

export const getDecisionById = async (id) => {
  try {
    if (!id) throw new Error('getDecisionById: id is required');
    
    // The clean way: just point directly to the document using its ID
    const docRef = doc(db, "decisions", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error("Decision not found!");
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`getDecisionById failed: ${message}`);
  }
};
export async function addReflection(id, reflectionData) {
  try {
    if (!id) throw new Error('addReflection: id is required')
    if (!reflectionData || typeof reflectionData !== 'object') {
      throw new Error('addReflection: reflectionData must be an object')
    }

    const { actualOutcome, rating, notes } = reflectionData

    if (typeof actualOutcome !== 'string' || actualOutcome.trim().length === 0) {
      throw new Error('addReflection: actualOutcome is required')
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error('addReflection: rating must be an integer from 1 to 5')
    }
    if (typeof notes !== 'string') {
      throw new Error('addReflection: notes must be a string')
    }

    const reflection = {
      actualOutcome: actualOutcome.trim(),
      rating,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    }

    const ref = doc(db, 'decisions', id)
    await updateDoc(ref, { reflection })
    return await getDecisionById(id)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    throw new Error(`addReflection failed: ${message}`)
  }
}

export async function deleteDecision(id) {
  try {
    if (!id) throw new Error('deleteDecision: id is required')

    await deleteDoc(doc(db, 'decisions', id))
    return true
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    throw new Error(`deleteDecision failed: ${message}`)
  }
}

