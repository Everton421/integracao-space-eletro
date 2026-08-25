import { conn_api, database_api, db_estoque } from "../../../../database/databaseConfig";
import { DateService } from "../../../../shared/utils/date-service";
import { FormatString } from "../../../../shared/utils/format-string";
type resultProductsSynced = {
      codigo_sistema:number 
       descricao:string  
       Id_bling   :number
        sku   :string
          estoque  :number
          saldo_enviado  :number

}
type resultDeposit = {
    id:number
    id_bling:string
    descricao:string     
}

export class ProductApplicationDataAcess{


        async inserir( value:any ) {
   
            return new Promise( async (resolve, reject)=>{

                const { id_bling, codigo_sistema , descricao, sku} = value;
                    
                let descricaoSemAspas =  FormatString.formatDescription(descricao);
                
                const sql = ` INSERT INTO ${database_api}.produtos VALUES ('${id_bling}','${descricaoSemAspas}','${codigo_sistema}', '${DateService.obterDataHoraAtual()}','0','${sku}')` 

                await conn_api.query(sql, (err, result)=>{
                    if(err){
                        reject(err);
                    }else{
                        resolve(result);
                    }
                })
            })
        }

        async buscaTodos(codigo?:number):Promise<resultProductsSynced[]>{
            return new Promise(   ( resolve, reject )=>{
                let sql = ` SELECT p.codigo_sistema , p.descricao, p.Id_bling, ps.SKU sku, ps.ESTOQUE estoque, saldo_enviado  
                 FROM ${database_api}.produtos  p
                 JOIN ${db_estoque}.prod_saldo ps on ps.CODIGO = p.codigo_sistema 
                 `
                 if(codigo ){
                    sql+= `WHERE p.codigo_sistema = '${codigo}' ORDER BY p.Id_bling  ASC`
                 }else{
                    sql+= ` ORDER BY p.Id_bling  ASC`

                 }
                  conn_api.query(sql, (err, result)=>{
                    if(err){
                        reject(err);
                    }else{
                        resolve(result);
                    }
                })
            })
        }
        async finCodeProductSynced(codigo?:number):Promise< { codigo_sistema:number ,    Id_bling:number,   saldo_enviado:number }[]>{
            return new Promise(   ( resolve, reject )=>{
                let sql = ` SELECT p.codigo_sistema ,   p.Id_bling,  p.saldo_enviado  
                 FROM ${database_api}.produtos  p
                 `
                 if(codigo ){
                    sql+= `WHERE p.codigo_sistema = '${codigo}' ORDER BY p.Id_bling  ASC`
                 }else{
                    sql+= ` ORDER BY p.Id_bling  ASC`

                 }
                  conn_api.query(sql, (err, result)=>{
                    if(err){
                        reject(err);
                    }else{
                        resolve(result);
                    }
                })
            })
        }

        async buscaSincronizados(){
            return new Promise(   ( resolve, reject )=>{
                const sql = ` SELECT p.codigo_sistema , p.descricao, p.Id_bling, p.sku, p.saldo_enviado estoque    
                 FROM ${database_api}.produtos  p
                 ORDER BY p.codigo_sistema  ASC

                ;`
                  conn_api.query(sql, (err, result)=>{
                    if(err){
                        reject(err);
                    }else{
                        resolve(result);
                    }
                })
            })
        }
        async busca( produto:any ):Promise<resultProductsSynced[]>{
            return new Promise( async ( resolve, reject )=>{
                const sql = ` SELECT * FROM ${database_api}.produtos WHERE  codigo_sistema = ${produto} ;`
                await conn_api.query(sql, (err, result )=>{
                    if(err){
                        reject(err);
                    }else{
                        resolve(result);
                    }
                })
            })
        } 
      

        async findDeposit():Promise<resultDeposit[]>{
            return new Promise( async ( resolve, reject )=>{
                const sql = ` SELECT * FROM ${database_api}.depositos WHERE  id = 1;`

                await conn_api.query(sql, (err, result )=>{
                    if(err){
                        reject(err);
                    }else{
                        resolve(result);
                    }
                })
            })
        } 

        async saveDefaultDeposit(descricao:string, id_bling:string ):Promise<resultDeposit[]>{
            return new Promise( async ( resolve, reject )=>{
                const sql = ` INSERT INTO ${database_api}.depositos SET id = 1 , id_bling = '${id_bling}',
descricao = '${descricao}' ON DUPLICATE KEY UPDATE id_bling = '${id_bling}',
descricao = '${descricao}' ;`

                await conn_api.query(sql, (err, result )=>{
                    if(err){
                        reject(err);
                    }else{
                        resolve(result);
                    }
                })
            })
        } 

        async atualizaSaldoEnviado( id:any, saldo:any ){
            return new Promise( async ( resolve, reject )=>{
                const sql = ` UPDATE ${database_api}.produtos set saldo_enviado = ${saldo} WHERE  Id_bling = ${id} ;`

                await conn_api.query(sql, (err, result )=>{
                    if(err){
                        reject(err);
                    }else{
                        resolve(result);
                    }
                })
            })
        } 
        async delete( codigo:number,  ){
            return new Promise( async ( resolve, reject )=>{
                const sql = ` DELETE FROM  ${database_api}.produtos WHERE codigo_sistema = ${codigo};`
                await conn_api.query(sql, (err, result )=>{
                    if(err){
                        console.log(err)
                        reject(err);
                    }else{
                        resolve(result);
                    }
                })
            })
        }
}
