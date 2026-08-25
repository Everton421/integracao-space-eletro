import bodyParser from 'body-parser';
import cors from 'cors';
import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import "express-async-errors";
import path from 'path';
const https = require('https');
const fs = require('fs');

import { ApplicationConfigDataAcess } from './modules/application-config/data-acess/application-config-data-acess';
import { ProductApplicationDataAcess } from './modules/products/data-acess/product-application-data-acess/product-application-data-acess';
import { ProductErpDataAcess } from './modules/products/data-acess/product-erp-data-acess/product-erp-data-acess';
import { SendInventoryJob } from './modules/products/job/send-inventory-job';
import { GetDefaultDeposit } from './modules/products/services/get-default-deposit';
import { SendInventoryService } from './modules/products/services/send-inventory-sevice';
import { router } from './routes';
import ConfigApi from './shared/api';

        const app = express();

        app.set('view engine', 'ejs')
        app.use(bodyParser.urlencoded({ extended: true }))
        app.use(bodyParser.json())
        app.set('views', path.join(__dirname, 'Views'));
        
        app.use(express.json());    
        app.use(router)
        app.use(cors());
        app.use(
                (err:Error, req:Request, res:Response, next:NextFunction)=>{
                    if(err instanceof Error){
                        return res.status(400).json({
                            error: err.message,
                        })
                    }
                    res.status(500).json({
                        status:'error ',
                        messsage: 'internal server error.'
                    })
                })
                async function tarefas(){
                          const applicationConfigDataAcess = new ApplicationConfigDataAcess();
                        const resultConfig = await applicationConfigDataAcess.buscaConfig();

                        if(resultConfig.length > 0){

                        const productErpDataAcess = new ProductErpDataAcess();
                        const productApplicationDataAcess = new ProductApplicationDataAcess();
                        const api = new ConfigApi();
                        const getDefaultDeposit = new GetDefaultDeposit(productApplicationDataAcess, api);

                        const sendInventoryService = new SendInventoryService(productErpDataAcess,productApplicationDataAcess,api,getDefaultDeposit);
                        const sendInventoryJob = new SendInventoryJob( productApplicationDataAcess, sendInventoryService);

                            const config = resultConfig[0];

                            if (config.enviar_estoque === 1) {
                                await sendInventoryJob.execute();
                            } 
                       }else{
                    
                        }
                  } 
      
                  tarefas()
                const PORT_API = process.env.PORT; // Porta padrão para HTTPS



   app.listen(PORT_API, async ()=>{ 

    console.log(`app rodando porta ${PORT_API}  `)
    
})
   

