import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

export async function POST(request) {
  try {
    const { systemPrompt, messages } = await request.json();

    const response = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 2000,
      system: systemPrompt,
      messages: messages,
    });

    return Response.json({ content: response.content[0].text });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}