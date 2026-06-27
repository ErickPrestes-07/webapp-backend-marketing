const { ServiceBusClient } = require("@azure/service-bus");
require("dotenv").config();

const connectionString = process.env.SERVICEBUS_CONNECTION_STRING;
const queueName = process.env.QUEUE_NAME || "fila-matriculas";

async function enviarMatricula() {
    // Dados simulados da matrícula do aluno
    const matricula = {
        idAluno: Math.floor(Math.random() * 10000),
        nomeAluno: "Erick Felipe",
        curso: "Análise e Desenvolvimento de Sistemas",
        dataMatricula: new Date().toISOString()
    };

    const sbClient = new ServiceBusClient(connectionString);
    const sender = sbClient.createSender(queueName);

    try {
        console.log(`Sending enrollment to queue: ${JSON.stringify(matricula)}`);
        
        await sender.sendMessages({
            body: matricula
        });

        console.log("Enrollment successfully sent to Azure Service Bus!");
    } catch (error) {
        console.error("Error sending to queue:", error);
    } finally {
        await sender.close();
        await sbClient.close();
    }
}

enviarMatricula();
