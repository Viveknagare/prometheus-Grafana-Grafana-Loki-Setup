//for metrics
import express from "express";
import doSomeHeavyTask from "./doheavytask.js"
import client from "prom-client";

//for logs
import responseTime from "response-time";
import { createLogger, transports } from "winston";
import LokiTransport from "winston-loki";

//for logs
const options = {
    transports: [
        new LokiTransport({
            labels:{
                appName : "express"
            },
            host: "http://127.0.0.1:3100"
        })
    ]
}

const logger = createLogger(options)

//for metrics
const app = express();
const PORT = process.env.PORT || 8000;

const collectdefaultmetrics = client.collectDefaultMetrics;

collectdefaultmetrics({register:client.register})

const reqrestime = new client.Histogram({
    name: "http_express_req_res_time",
    help: "This tells us how many time is taken by request and response",
    labelNames: ["method", "route", "status_code"],
    buckets: [1, 50, 100, 200, 400, 800, 1000, 2000]
});

const totalreqcounter = new client.Counter({
    name:"total_req",
    help:"tells total requests"
})

app.use(responseTime((req, res,time) => {
    totalreqcounter.inc();
    reqrestime.labels({method: req.method, route:req.url, status_code: res.statusCode}).observe(time)
}))

app.get("/", (req, res)=>{
    logger.info("Req came on / router");
    res.send({message : "Hello from express server"})
});

app.get("/slow", async(req,res) => {
    try{
        logger.info("Req came on /slow router");
        const time = await doSomeHeavyTask();
        return res.json({
        status: "Success",
        message : `Heavy Task completed in Time ${time}ms `
        });
    }catch(error){
        logger.error(error.message);
        return res.status(500).json({status : "error", error :"Internal server error"})
    }
});

app.get("/metrics", async (req, res) => {
    res.setHeader('Content-Type', client.register.contentType);
    const metrics = await client.register.metrics();
    res.send(metrics);
});

app.listen(PORT, ()=>{
    console.log(`server is running on port ${8000}`);
});