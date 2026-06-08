import OpenAI from 'openai';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Missing OPENAI_API_KEY' },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => null);
    const message = body?.message;

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const client = new OpenAI({ apiKey });

    const response = await client.responses.create({
      model: 'gpt-4o-mini',
      instructions:
        'You are Sybill Trelawney, a general-purpose AI agent. Be helpful, calm, thoughtful, and concise unless the user asks for detail.',
      input: message,
    });

    return NextResponse.json({
      reply: response.output_text || "I couldn't generate a response.",
    });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json(
      { error: error?.message || 'AI request failed' },
      { status: 500 }
    );
  }
}
