import { Request, Response } from "express";
import { SendInventoryService } from "../services/send-inventory-sevice";
import { VinculateProduct } from "../services/vinculate-product";
import { ProductErpDataAcess } from "../data-acess/product-erp-data-acess/product-erp-data-acess";
import { ProductApplicationDataAcess } from "../data-acess/product-application-data-acess/product-application-data-acess";

export class ProdutoController {

    constructor(
         private vinculateProduct: VinculateProduct,
         private sendInventoryService: SendInventoryService,
         private productErpDataAcess: ProductErpDataAcess,
         private productApplicationDataAcess: ProductApplicationDataAcess   
    ){} 
 
    async vinculateProducts(req: Request, res: Response) {
        const { code } = req.body;
        const success = [];
        const errors = [];

        // Trata de forma uniforme se veio 1 único código ou um array de códigos
        const codeList = Array.isArray(code) ? code : [code];

        for (const item of codeList) {
            if (!item) continue;
            try{
                const result = await this.vinculateProduct.vinculate(Number(item));
                    success.push(result);
                
            }catch(e){
                console.log(e);
                errors.push(e);

            }
         
        }

        // CORRIGIDO: Retornando resposta JSON para o Express
        return res.status(200).json({ success, errors });
    }

    async sendInventory(req: Request, res: Response) {
        const { code } = req.body;
        const success = [];
        const errors = [];
        const messages = [];

        const codeList = Array.isArray(code) ? code : [code];

        for (const item of codeList) {
            if (!item) continue;

            const dataProdutoApplication = await this.productApplicationDataAcess.busca(item); 
            
            if (dataProdutoApplication.length) {
                const { Id_bling, codigo_sistema, saldo_enviado } = dataProdutoApplication[0];

                const result = await this.sendInventoryService.execute(codigo_sistema, saldo_enviado, Id_bling);
                
                messages.push(result?.message);

                if (result?.success) {    
                    success.push(result);
                } else {
                    errors.push(result);
                }
            } else {
                const msgErro = `Não foi encontrado registro de vínculo para o produto: ${item}`;
                messages.push(msgErro);
                errors.push({ success: false, message: msgErro });
            }
        }

        // Retorna o resumo e o detalhamento das mensagens para a View
        return res.status(200).json({
            sucessos: success.length,
            erros: errors.length,
            mensagens: messages
        });
    }
}