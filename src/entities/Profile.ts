import "reflect-metadata";
import { Entity, PrimaryColumn, Column, CreateDateColumn } from "typeorm";

@Entity("profiles")
export class Profile {
  @PrimaryColumn({ type: "uuid" })
  id: string;

  @Column({ unique: true })
  name: string;

  @Column()
  gender: string;

  @Column({ type: "float" })
  gender_probability: number;

  @Column({ type: "int" })
  age: number;

  @Column()
  age_group: string;               // child, teenager, adult, senior

  @Column({ length: 2 })
  country_id: string;

  @Column()                       // Full country name (e.g., "Nigeria")
  country_name: string;

  @Column({ type: "float" })
  country_probability: number;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  created_at: Date;
}