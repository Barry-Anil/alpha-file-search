import { streamText } from 'ai';
import { google } from '@ai-sdk/google';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const systemContext = `
    You are a helpful assistant chatting with a user about the vgeerp02.pdf file.
    You have access to the full content of the file.
    
    Key info from vgeerp02.pdf:
    - The VGEERP02 is a high-performance enterprise resource planning module.
    - Specifications: Input Voltage 24V DC, Operating Temp -10°C to 60°C.
    - Communication protocols: Ethernet/IP and Modbus TCP.
    - Installation: Mount on DIN rail, ensure proper grounding.
    - Troubleshooting: Red LED indicates power supply voltage issue.
    
    Answer user questions based on this context. Be concise and helpful.
  `;

  const result = streamText({
    model: google('gemini-2.0-flash-exp'),
    system: systemContext,
    messages,
  });

  return result.toTextStreamResponse();
}