import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { Groq } from 'groq-sdk';
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    // Fetch data for the system prompt
    const clients = await db.client.findMany();
    const trips = await db.trip.findMany({ include: { vehicle: true, driver: true, client: true } });
    const vehicles = await db.vehicle.findMany();
    const drivers = await db.driver.findMany();
    const payments = await db.payment.findMany();

    const systemPrompt = `Tu es l'assistant IA exclusif de "RHS Logistic App". Ton rôle est d'aider le gestionnaire à analyser les données logistiques, ses clients, ses véhicules, ses missions, et ses finances. Réponds toujours de manière professionnelle, utile, claire, en français.

VOICI LES DONNÉES EN TEMPS RÉEL DE L'APPLICATION:
- Clients (${clients.length}) : ${clients.map(c => c.name).join(', ')}
- Équipe Chauffeurs (${drivers.length}) : ${drivers.map(d => d.name).join(', ')}
- Flotte Véhicules (${vehicles.length}) : ${vehicles.map(v => v.registration + ' (' + v.type + ')').join(', ')}
- Missions Planifiées/En Cours/Terminées : ${trips.map(t => `[Réf: ${t.reference} | De: ${t.origin} À: ${t.destination} | Client: ${t.client?.name || 'Inconnu'} | Véhicule: ${t.vehicle?.registration || 'N/A'} | Prix: ${t.price} MAD | Statut: ${t.status}]`).join('; ')}
- Encaissements Totaux : ${payments.reduce((sum, p) => sum + p.amount, 0)} MAD (répartis sur ${payments.length} paiements).

Utilise ces données exactes pour répondre précisément aux questions relatives à RHS Logistic.`;

    const apiMessages = [
      { role: "system", content: systemPrompt },
      ...messages
    ];

    const chatCompletion = await groq.chat.completions.create({
      messages: apiMessages as any,
      model: "qwen/qwen3-32b",
      temperature: 0.6,
      max_completion_tokens: 4096,
      top_p: 0.95,
      stream: true,
      stop: null
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of chatCompletion) {
            const text = chunk.choices[0]?.delta?.content || '';
            if (text) controller.enqueue(encoder.encode(text));
          }
        } catch (err) {
          console.error("Stream error", err);
        } finally {
          controller.close();
        }
      }
    });

    return new Response(readable, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });

  } catch (error: any) {
    console.error('Error in AI chat route:', error);
    return NextResponse.json({ error: 'Failed to communicate with AI' }, { status: 500 });
  }
}
