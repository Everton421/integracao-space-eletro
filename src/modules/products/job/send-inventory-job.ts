import { verificaTokenTarefas } from "../../../Middlewares/TokenMiddleware";
import { ProductApplicationDataAcess } from "../data-acess/product-application-data-acess/product-application-data-acess";
import { SendInventoryService } from "../services/send-inventory-sevice";


export class SendInventoryJob{
  
   constructor( private productApplicationDataAcess: ProductApplicationDataAcess, private sendInventoryService:SendInventoryService ){
  }

      async execute(){

        var cron = require('node-cron');
        const tempoEstoque = process.env.ENVIAR_ESTOQUE;

        cron.schedule(tempoEstoque, async () => {
              let estoqueExecutando = false;
           await verificaTokenTarefas();
            
            console.log('[V] Iniciando tarefa de envio de estoque...');
      
            try {
              if(estoqueExecutando){
                console.log(`[V] Tarefa de envio de estoque ainda em execução!`)
                return
              }
              estoqueExecutando = true
           
              const produtosEnviados  = await this.productApplicationDataAcess.finCodeProductSynced();
              if(produtosEnviados.length > 0 ){
                console.log(`[V] Atualizando estoque ${produtosEnviados.length} produtos...`);

              for(const data of produtosEnviados){
                const { Id_bling ,codigo_sistema,  saldo_enviado} = data;
                   await this.sendInventoryService.execute(codigo_sistema, saldo_enviado ,Id_bling )
              }

            }
            
            
            } catch (err) {
              console.log('Erro ao enviar estoque:', err);
            } finally {
              estoqueExecutando = false;
            }
          });
    }
}