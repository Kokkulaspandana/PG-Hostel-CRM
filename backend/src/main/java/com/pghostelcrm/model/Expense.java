package com.pghostelcrm.model;
import jakarta.persistence.*;
@Entity @Table(name="expenses")
public class Expense {
    @Id private Long id;
    private String title; private String category; private int amount; private String date;
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public String getTitle(){return title;} public void setTitle(String v){title=v;}
    public String getCategory(){return category;} public void setCategory(String v){category=v;}
    public int getAmount(){return amount;} public void setAmount(int v){amount=v;}
    public String getDate(){return date;} public void setDate(String v){date=v;}
}
