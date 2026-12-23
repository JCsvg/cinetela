import test from 'node:test'
import assert from 'node:assert/strict'
import {programar,reservar,sugerir} from '../src/demo/bilheteria.ts'
test('libera a poltrona ao expirar e preserva o pagamento',()=>{
 const p={situacao:'reserva',prazo:90,lugares:['A2']}
 assert.throws(()=>reservar([p],p,[],89))
 assert.equal(reservar([p],p,[],90).length,2)
 assert.throws(()=>reservar([{...p,situacao:'pago'}],p,[],100))
})
test('só sugere assentos vizinhos livres',()=>{
 assert.deepEqual(sugerir(['A','B'],3,2,['A2','B3']),['B1','B2'])
 assert.deepEqual(sugerir(['A'],3,2,['A2']),[])
})
test('sessões respeitam limpeza e encerramento',()=>{
 const grade=programar([{titulo:'Teste',duracaoMin:90,demanda:5}],2,20)
 for(const sala of [1,2]){
 let fim=0
 for(const e of grade.filter(e=>e.sala===sala)){
 assert.ok(e.inicio>=fim+20&&e.fim<=1440);fim=e.fim
 }
 }
})
