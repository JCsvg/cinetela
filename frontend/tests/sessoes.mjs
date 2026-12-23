import test from 'node:test'
import assert from 'node:assert/strict'
import {agruparPorDia} from '../src/utils/formatar.ts'
test('o mesmo horário em dias diferentes fica em grupos com data própria',()=>{
 const sessoes=['2026-12-24T19:00:00-03:00','2026-12-24T21:30:00-03:00','2026-12-25T19:00:00-03:00'].map((iniciaEm,id)=>({id,iniciaEm}))
 const grupos=agruparPorDia(sessoes)
 assert.deepEqual(grupos.map(g=>g.sessoes.map(s=>s.id)),[[0,1],[2]])
 assert.match(grupos[0].dia,/24 de dezembro/)
 assert.match(grupos[1].dia,/25 de dezembro/)
 assert.deepEqual(agruparPorDia([]),[])
})
