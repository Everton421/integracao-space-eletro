import axios from "axios";
import { TokenDataAcess } from "../modules/authorization/data-acess/token-data-acess";

export class ConfigApi {
    config: any;

    constructor() {
        this.configurarApi();
    }

    async configurarApi() {
        try {
            const aux = new TokenDataAcess();
            const tokenObj: any = await aux.findToken(); // Obtém o token usando o método findToken()
            const url_bling = process.env.BASE_URL;
            const token = tokenObj[0].token; // Obtém o token do objeto retornado

            // Cria a instância do axios com o token
            this.config = axios.create({
                baseURL: url_bling,
                 
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
        } catch (error:any) {
            throw new Error(`Erro ao configurar API: ${error.message}`);
        }
    }



}

export default ConfigApi;
