import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {z} from "zod";


// Create a MCP server 
const server = new McpServer({
    name :"Currency Converter MCP Server",
    version: "1.0.0",   
});

server.tool(
    "ConvertCureency",
    "Convert an amount from one currency to another",
    {
        amount: z.number().min(0).describe("The amount of money to convert"),
        fromCurrency: z.string().length(3).describe("The currency code to convert from, e.g. USD"),
        toCurrency: z.string().length(3).describe("The currency code to convert to, e.g. EUR"),
    },
    async ({amount, fromCurrency, toCurrency}) => {
        try {

            const res= await fetch(`https://open.er-api.com/v6/latest/${fromCurrency.toUpperCase()}`);

            const data =await  res.json();

            const rate=data.rates[toCurrency.toUpperCase()];
            const converted =(amount*rate).toFixed(2);
            const resul= `${amount} ${fromCurrency.toUpperCase()} = ${converted} ${toCurrency.toUpperCase()}`;
            // Need to implement actual currency conversion logic here
            return {
                content:[
                    {
                    type: "text",
                    text: `Converted ${amount} ${fromCurrency} to ${toCurrency}`
                    }
                ]
            }
        }catch(err){
            return {
                content:[
                    {
                        type: "text",
                        text: `Error converting currency: ${err.message}`
                    }
                ]
            }
        }
    }
)

async function startServer(){
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error(" :) MCP convert currency server started  ")
}

startServer().catch((err)=>{
    console.error("Error starting MCP server:", err);
    process.exit(1);
})