import { ProductApplicationDataAcess } from "../data-acess/product-application-data-acess/product-application-data-acess";

type payloadDeposit ={
    id: number,
    descricao: string,
    situacao: number,
    padrao: boolean,
    desconsiderarSaldo: boolean
} 

export class GetDefaultDeposit{
    private productApplicationDataAcess:ProductApplicationDataAcess;
       private api:any

    constructor(  productApplicationDataAcess:ProductApplicationDataAcess, api:any){
       this.productApplicationDataAcess= productApplicationDataAcess;
       this.api = api;
   } 

    async getDefaultDeposit(){  
         const defaultDeposito = await this.productApplicationDataAcess.findDeposit();
        if(defaultDeposito.length){
            return defaultDeposito[0].id_bling;
        }else{
            await this.api.configurarApi(); // Aguarda a configuração da API
            try{
                const responsePayload = await this.api.config.get('/depositos') ;
                const payload = responsePayload.data.data as payloadDeposit;

                    await this.productApplicationDataAcess.saveDefaultDeposit(payload.descricao, String(payload.id));

                    return String(payload.id)
            }catch(e: any){
                throw new Error(`Erro ao tentar buscar depositos no bling ${e.response.data}`)
             }
            
        }

    }
}