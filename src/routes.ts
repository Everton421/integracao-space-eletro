import { Router } from "express";
  
import 'dotenv/config';
import { verificaToken } from "./Middlewares/TokenMiddleware";
import { TokenController } from "./modules/auth/controller/token-controller";
import { ProdutoController } from "./modules/products/controller/ProdutoController";
import { ProductApplicationDataAcess } from "./modules/products/data-acess/product-application-data-acess/product-application-data-acess";
import { ProductErpDataAcess } from "./modules/products/data-acess/product-erp-data-acess/product-erp-data-acess";
import { GetDefaultDeposit } from "./modules/products/services/get-default-deposit";
import { SendInventoryService } from "./modules/products/services/send-inventory-sevice";
import { VinculateProduct } from "./modules/products/services/vinculate-product";
import ConfigApi from "./shared/api";
import { ApplicationConfigDataAcess } from "./modules/application-config/data-acess/application-config-data-acess";
const cron = require('node-cron')
const router = Router();


const productErpDataAcess = new ProductErpDataAcess();
const productApplicationDataAcess = new ProductApplicationDataAcess();
const api = new ConfigApi();
const getDefaultDeposit = new GetDefaultDeposit(productApplicationDataAcess, api);

const sendInventoryService = new SendInventoryService(productErpDataAcess,productApplicationDataAcess,api,getDefaultDeposit);

  const vinculateProduct = new VinculateProduct(productErpDataAcess,productApplicationDataAcess , api);
 const productController = new ProdutoController(vinculateProduct,sendInventoryService, productErpDataAcess, productApplicationDataAcess );
 const applicationConfigDataAcess = new ApplicationConfigDataAcess();


router.get('/',  async (req,res) =>{
    const sincronizados = await productApplicationDataAcess.buscaSincronizados();
  const produtos = await productErpDataAcess.buscaProdutos();
  const tabelas = await productErpDataAcess.buscaTabelaDePreco();
res.render('index',{'produtos' : produtos, 'sincronizados':sincronizados, 'tabelas': tabelas});
 })

  router.get('/callback', async (req, res, next) => {
   const apitokenController = new TokenController;
    const token = apitokenController.obterToken(req,res,next);
  });



router.get('/getProdutos', async( req,res)=>{
   await productController.vinculateProducts(req,res)
  })
  

router.get('/estoque-produtos',  async (req,res) =>{
    const produtos = await productErpDataAcess.buscaestoqueEmpresas();
   res.render('estoque',{'produtos' : produtos});
})
  
router.post('/api/produtos',   async (req, res)=>{ 
      await productController.vinculateProducts(req,res)
})
       
router.post('/send-inventory',    async (req, res)=>{ 
    await productController.sendInventory(req,res)
})

router.delete('/api/produtos/:codigo',  async  (req,res)=>{
        const codigo = req.params.codigo;
        try{
             await productApplicationDataAcess.delete(Number(codigo));
  
            }catch(e:any){
              res.status(500).json({ msg: 'Erro ao deletar', error: e.message });
          }
})
  

router.get('/configuracoes', async (req, res) => {
  let dadosConfig = await applicationConfigDataAcess.buscaConfig();
  let tabelasDePreco = await productErpDataAcess.buscaTabelaDePreco();
  const client_id = process.env.CLIENT_ID;
  const secret = process.env.CLIENT_SECRET;

  const authorizationUrlApiBling = `https://www.bling.com.br/Api/v3/oauth/authorize?response_type=code&client_id=${client_id}&state=5f8c227b11184e3a0ee2426406429fda`;
  
  res.render('configuracoes', { dados: dadosConfig[0], tabelas: tabelasDePreco,   url_authorization: authorizationUrlApiBling})

})
 
     export { router };

