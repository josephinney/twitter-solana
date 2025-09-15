import * as anchor from '@coral-xyz/anchor';
import { Program } from '@coral-xyz/anchor';
import { Connection } from '@solana/web3.js';
import type { Basic } from '../../anchor/target/types/basic'
import idl from '../../anchor/target/idl/basic.json'

// Conexion al validator local
const connection = new Connection('http://localhost:8899');

// Provider sin wallet (solo lectura)
const provider = new anchor.AnchorProvider(connection, {} as any, {})

export const program = new Program<Basic>(idl as Basic, provider)