package com.pghostelcrm.model;
import jakarta.persistence.*;
@Entity @Table(name="rooms")
public class Room {
    @Id private String room;
    private int floor; private String sharing; private int beds; private int rent;
    public String getRoom(){return room;} public void setRoom(String v){room=v;}
    public int getFloor(){return floor;} public void setFloor(int v){floor=v;}
    public String getSharing(){return sharing;} public void setSharing(String v){sharing=v;}
    public int getBeds(){return beds;} public void setBeds(int v){beds=v;}
    public int getRent(){return rent;} public void setRent(int v){rent=v;}
}
