import { verificaTokenTarefas } from "../../../Middlewares/TokenMiddleware";
import { Delay } from "../../../shared/utils/delay";
import { ProductApplicationDataAcess } from "../data-acess/product-application-data-acess/product-application-data-acess";
import { ProductErpDataAcess } from "../data-acess/product-erp-data-acess/product-erp-data-acess";

import { GetDefaultDeposit } from "./get-default-deposit";

export class SendInventoryService{

    private productErpDataAcess: ProductErpDataAcess;
    private productApplicationDataAcess: ProductApplicationDataAcess;
    private getDefaultDeposit: GetDefaultDeposit;
    private api: any

    constructor(productErpDataAcess: ProductErpDataAcess, productApplicationDataAcess: ProductApplicationDataAcess, api: any, getDefaultDeposit: GetDefaultDeposit) {
        this.productErpDataAcess = productErpDataAcess;
        this.productApplicationDataAcess = productApplicationDataAcess;
        this.getDefaultDeposit = getDefaultDeposit
        this.api = api;
    }

    async execute(codigo: number, ultimo_saldo_enviado: number, id_produto_bling: number) {
        

        try {
            await this.api.configurarApi(); // Aguarda a configuração da API
                const deposito = await this.getDefaultDeposit.getDefaultDeposit();

                const resultSaldo = await this.productErpDataAcess.buscaEstoqueReal(codigo);
                if (resultSaldo.length > 0) {
                    const { ESTOQUE } = resultSaldo[0];
                    if (ultimo_saldo_enviado !== ESTOQUE) {
                        
                        const resultSendStoque = await this.sendInventory(Number(deposito), ESTOQUE, id_produto_bling );
 
                            let status = resultSendStoque.status;
                            let estoqueEnviado;

                            if (resultSendStoque.status !== 201 ) {

                                while (status === 429) {
                                    await Delay.execute(2000);
                                    console.log(` aguardando para enviar saldo para o produto ${codigo}...`)
                                    estoqueEnviado = await this.sendInventory(Number(deposito), ESTOQUE, id_produto_bling );

                                    status = estoqueEnviado.status

                                    if (status === 201 || status === 200) {
                                        await this.productApplicationDataAcess.atualizaSaldoEnviado(id_produto_bling, ESTOQUE);
                                        console.log(` enviado saldo para produto: ${codigo}   saldo: ${ESTOQUE}  idBling: ${id_produto_bling} `);
                                        return { success: true, message: `Enviado saldo para produto: ${codigo}   saldo: ${ESTOQUE}  idBling: ${id_produto_bling} ` }
                                    }
                                }

                            } else {
                                console.log(` enviado saldo para produto: ${codigo}   saldo: ${ESTOQUE}  idBling: ${id_produto_bling} `);
                                await this.productApplicationDataAcess.atualizaSaldoEnviado(id_produto_bling, ESTOQUE);
                            }

                        await Delay.execute(2000);

                    } else {

                        console.log(`ultimo saldo enviado para o produto ${codigo} igual ao saldo atual, saldo nao enviado`);
                        return { success: false, message: `ultimo saldo enviado para o produto ${codigo} igual ao saldo atual, saldo nao enviado` }
                    }
                }else{
                    return { success: false, message: `não foi encontrado registro de estoque do produto ${codigo} no sistema.`}
                }

        } catch (error) {
            console.log(error)
            return { success: false, message: error }
        }

    }

    async sendInventory(deposito_id:number,estoque:number, id_produto_bling:number ){
        const payload = {
            "produto": {
                "id": id_produto_bling
            },
            "deposito": {
                "id": deposito_id
            },
            "operacao": "B",
            "preco": 0,
            "custo": 0,
            "quantidade": estoque,
            "observacoes": ""
        }

            await this.api.configurarApi(); // Aguarda a configuração da API
              return  await this.api.config.post('/estoques', payload);

    }


    async executeHandlerProduct (code:number){
        const dataProdutoApplication = await this.productApplicationDataAcess.busca(code); 
            
        if (dataProdutoApplication.length) {
            const { Id_bling, codigo_sistema, saldo_enviado } = dataProdutoApplication[0];

            const result = await this.execute(codigo_sistema, saldo_enviado, Id_bling);
             return result;
        } else {
            const msgErro = `Não foi encontrado registro de vínculo para o produto: ${code}`;
            return { success: false, message: msgErro } ;
        }
    }
}