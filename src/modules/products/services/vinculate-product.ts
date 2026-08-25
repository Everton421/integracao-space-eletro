import { conn_api, database_api } from "../../../database/databaseConfig";
import { DateService } from "../../../shared/utils/date-service";
import { Delay } from "../../../shared/utils/delay";
import { FormatString } from "../../../shared/utils/format-string";
import { ProductApplicationDataAcess } from "../data-acess/product-application-data-acess/product-application-data-acess";
import { ProductErpDataAcess } from "../data-acess/product-erp-data-acess/product-erp-data-acess";

export class VinculateProduct{

     constructor( private productErpDataAcess:ProductErpDataAcess,  private productApplicationDataAcess:ProductApplicationDataAcess, private api:any){
    } 
 
/*
    async criarVinculo(){
        let produtos:any=[];
        await this.api.configurarApi(); // Aguarda a configuração da API
        
      let pagina = 1;
      let continuar = true;
       
      while(continuar){

        try{
              const response  = await this.api.config.get(`/produtos`,{
                params: {
                  pagina: pagina,
                  tipo: 'P',
                  criterio:2
                }
              })  

              let  produtosResponse = response.data.data;

                  if( produtosResponse.length > 0){
                      produtos  =  produtos.concat(produtosResponse);;
                    pagina++;
                  }else{
                    continuar = false;
                  }

        }catch(err){
            console.log("erro ao buscar produtos "+err)
            continuar = false;
        }

      }


          for(let prod of produtos ){  
  
          const    id_bling = prod.id   
          const  codigo_sistema = parseInt(prod.codigo); 
          const     descricao  = prod.nome
            if( isNaN(codigo_sistema)){
              console.log('codigo invalido');
              continue;
            }

              const value = {
                  id_bling,codigo_sistema, descricao
              }

              await Delay.execute(2000);

                let produtoDoErp:any = [];
                try{
                  produtoDoErp = await this.productErpDataAcess.buscaProduto(prod.codigo);
                }catch(err){
                }
                if( produtoDoErp.length > 0 ){

                  let descricaoSemAspas = FormatString.formatDescription(descricao);
                  const sql = ` INSERT INTO ${database_api}.produtos VALUES ('${id_bling}','${descricaoSemAspas}','${codigo_sistema}', '${DateService.obterDataHoraAtual()}','0')
                  ON  DUPLICATE KEY UPDATE codigo_sistema = '${codigo_sistema}';
                  ` 
                  await conn_api.query(sql, (err:any, result)=>{
                      if(err){
              console.log(err);
                      }else{
                        console.log(result)
                      }
                  })
                }else{
                   console.log('produto nao encontrado no ERP cod: '+prod.codigo)
                  
                  }

  
      }

    }*/

  async   vinculate(codigo:number){
          
          const produtoSincronizado:any = await this.productApplicationDataAcess.busca(codigo);

       if(produtoSincronizado.length > 0 ){
          console.log(`produto ${codigo} ja foi enviado  `);
             return {success:false, message:`produto ${codigo} ja foi enviado`}

          }else{
                  let produtoSemVinculo:any = [];
                       
                      produtoSemVinculo = await this.api.config.get('/produtos',{
                          params: { 
                              pagina: 1,
                              limite: 100,
                              criterio: 2,
                              codigo: codigo
                          }
                      } )
                  
                if( produtoSemVinculo.data.data.length > 0 ){
                  const resultProductErp = await this.productErpDataAcess.findPartialProduct(codigo);
                  if(resultProductErp.length){

                    const {CODIGO, DESCRICAO, OUTRO_COD  } =resultProductErp[0];

                   
                       const payload = {
                        id_bling : produtoSemVinculo.data.data[0].id,
                        codigo_sistema : CODIGO,
                         descricao: DESCRICAO,
                         sku:  OUTRO_COD
                            }
              
                              let prod:any =  await this.productApplicationDataAcess.inserir(payload);
                                  if(prod.affectedRows === 1){
                                      console.log(`gerado vinculo para o produto ${CODIGO}`);
                                      return { success: true, message: `gerado vinculo para o produto ${CODIGO}`}
                                    }else{
                                      return { success: false, message: `erro ao gerar vinculo para o produto ${CODIGO}`}
                                  }
                  }else{
                   return { success: false, message: `Produto ${codigo} não foi encontrado nno sistema.`}
                  }
               }else{ 
                return { success: false, message: `Produto ${codigo} não foi encontrado no bling.`}
              }
                  
         }

  }
 
}
