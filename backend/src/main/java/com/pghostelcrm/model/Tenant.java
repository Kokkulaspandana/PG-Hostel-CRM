package com.pghostelcrm.model;
import jakarta.persistence.*;
import java.time.LocalDate;
@Entity @Table(name="tenants")
public class Tenant {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    private String name;
    private String room;
    private String bed;
    private String phone;
    private int rent;
    private boolean rentPaid;
    private String sharing;
    private String food;
    private LocalDate joinedDate = LocalDate.now();
    public Long getId(){return id;}
    public String getName(){return name;} public void setName(String v){name=v;}
    public String getRoom(){return room;} public void setRoom(String v){room=v;}
    public String getBed(){return bed;} public void setBed(String v){bed=v;}
    public String getPhone(){return phone;} public void setPhone(String v){phone=v;}
    public int getRent(){return rent;} public void setRent(int v){rent=v;}
    public boolean isRentPaid(){return rentPaid;} public void setRentPaid(boolean v){rentPaid=v;}
    public String getSharing(){return sharing;} public void setSharing(String v){sharing=v;}
    public String getFood(){return food;} public void setFood(String v){food=v;}
    public LocalDate getJoinedDate(){return joinedDate;}
}
