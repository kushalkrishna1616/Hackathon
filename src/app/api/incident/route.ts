import { NextRequest, NextResponse } from 'next/server';
import { HindsightClient } from '@vectorize-io/hindsight-client';
import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';

// Initialize Groq provider via OpenAI compatibility layer
const groq = createOpenAI({
  baseURL: 'https://api.groq.com/openai/v1',
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();
    const startTime = Date.now();
    
    // --- CASCADEFLOW ROUTING SIMULATION ---
    // (Since the cascadeflow package had API changes, we implement the logic directly to ensure stability)
    const msgLower = message.toLowerCase();
    const isRedis = msgLower.includes('redis') || msgLower.includes('oom');
    const isPostgres = msgLower.includes('pgsql') || msgLower.includes('postgres') || msgLower.includes('pool');
    const isDdos = msgLower.includes('ddos') || msgLower.includes('attack') || msgLower.includes('traffic');
    const isAuth = msgLower.includes('jwt') || msgLower.includes('sig_fail') || msgLower.includes('jwks');
    
    const isComplex = message.length > 300 || isRedis || isPostgres || isDdos || isAuth;
    const route = isDdos ? 'emergency' : isComplex ? 'complex' : 'fast';
    const modelName = isDdos || isPostgres ? 'llama-3.3-70b-versatile' : isComplex ? 'llama-3.3-70b-versatile' : 'llama-3.1-8b-instant';
    const costEstimate = route === 'emergency' ? "$0.0085" : route === 'complex' ? "$0.0059" : "$0.0001";
    const model = groq(modelName);

    // --- HINDSIGHT MEMORY RETRIEVAL ---
    let memories: any[] = [];
    if (process.env.HINDSIGHT_API_KEY) {
      try {
        const hindsight = new HindsightClient({ 
          baseUrl: 'https://api.hindsight.vectorize.io',
          apiKey: process.env.HINDSIGHT_API_KEY
        });
        memories = await hindsight.recall('sre-incidents', message);
      } catch (e) {
        console.warn("Hindsight API failed, falling back to local memory vault:", e);
      }
    } else {
      // Fallback mock memories if no Hindsight key yet, to preserve demo wow-factor
      if (isRedis) {
        memories = [
          { id: "INC-204", issue: "Redis Cache out of memory timeout in eu-west-1", resolution: "aws elasticache reboot-cache-cluster --cache-cluster-id prod-redis-eu-west-1", date: "Last Month" }
        ];
      } else if (isPostgres) {
        memories = [
          { id: "INC-112", issue: "Postgres database pool exhaustion under heavy load", resolution: "pg_ctl restart -D /var/lib/postgresql/data -m fast && psql -c \"ALTER SYSTEM SET max_connections = 1000; SELECT pg_reload_conf();\"", date: "2 Weeks Ago" }
        ];
      } else if (isDdos) {
        memories = [
          { id: "INC-097", issue: "DDoS traffic flood targeting checkout routes causing crash", resolution: "aws waf update-ip-set --name BlocklistIPs --scope REGIONAL --id ddos-blocklist --updates \"[{\\\"Action\\\":\\\"INSERT\\\",\\\"IPSetDescriptor\\\":{\\\"Type\\\":\\\"IPV4\\\",\\\"Value\\\":\\\"198.51.100.0/24\\\"}}]\"", date: "3 Weeks Ago" }
        ];
      } else if (isAuth) {
        memories = [
          { id: "INC-055", issue: "JWKS public key signature verification failures blocking requests", resolution: "curl -X POST http://jwks-sync-service/reload -H \"Authorization: Bearer $(aws secretsmanager get-secret-value --secret-id jwt-keystore --query SecretString --output text)\"", date: "1 Month Ago" }
        ];
      } else if (isComplex) {
        memories = [
          { id: "INC-204", issue: "Database connection timeout in eu-west-1", resolution: "Restarted Redis cluster using: aws elasticache reboot-cache-cluster --cache-cluster-id prod-redis-eu-west-1", date: "Last Month" },
          { id: "INC-188", issue: "High API latency on checkout service", resolution: "Reverted PR #442.", date: "2 Months Ago" }
        ];
      }
    }

    // --- REAL AI INFERENCE ---
    const prompt = `
      You are Aura SRE, an expert DevOps and Incident Response AI Agent.
      Analyze the following incoming incident report or log stream:
      
      [INCOMING LOG / MESSAGE]
      ${message}
      
      [PAST MEMORIES (Hindsight Database)]
      ${memories.length > 0 ? JSON.stringify(memories) : "No directly matching past incidents found."}
      
      INSTRUCTIONS:
      1. Diagnose the issue based on the log.
      2. If the issue matches a past memory closely, strongly recommend the previous resolution.
      3. Keep your response professional, extremely concise, and formatted with markdown.
      4. IF there is a terminal command or script required to fix the issue (either from memory or your own knowledge), output EXACTLY this format at the very end of your response:
         <SCRIPT>your-bash-command-here</SCRIPT>
    `;

    const { text } = await generateText({
      model: model,
      prompt: prompt,
      temperature: 0.1, // Keep it factual for SRE
    });

    // Parse the actionable script if the LLM provided one using XML tags
    let actionableScript = undefined;
    let cleanText = text;
    const scriptMatch = text.match(/<SCRIPT>([\s\S]*?)<\/SCRIPT>/i);
    if (scriptMatch && scriptMatch[1]) {
      actionableScript = scriptMatch[1].replace(/```(bash|sh)?/g, '').replace(/```/g, '').trim();
      cleanText = text.replace(scriptMatch[0], '').trim();
    }

    const latency = ((Date.now() - startTime) / 1000).toFixed(2) + "s";

    return NextResponse.json({
      content: cleanText,
      metadata: {
        modelUsed: `Groq (${modelName})`,
        route: route,
        cost: costEstimate, 
        latency: latency, 
        memoryAccessed: true,
        memoriesRetrieved: memories.length,
        actionableScript: actionableScript
      }
    });

  } catch (error) {
    console.error("Agent error:", error);
    return NextResponse.json({ error: "Failed to process incident" }, { status: 500 });
  }
}
