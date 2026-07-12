/**
 * src/services/responseService.ts
 *
 * Writes Zafar's answers to action cards back to Firebase.
 * SOFi's Python side polls /sofi/responses/{card_id} via wait_for_response_tool.
 */

import { db } from './firebase';

export async function writeResponse(cardId: string, response: string): Promise<void> {
  await db()
    .ref(`/sofi/responses/${cardId}`)
    .set({
      response,
      answered_at: Date.now(),
    });
}
